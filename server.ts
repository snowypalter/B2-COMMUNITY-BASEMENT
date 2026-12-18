import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PACKAGE_PRICING: Record<string, number> = {
  REGULAR: 350000,
  JERSEY_BUNDLE: 750000,
};

const VA_PREFIXES: Record<string, string> = {
  VA_BCA: '39012',
  VA_MANDIRI: '88608',
  VA_BRI: '26215',
};

function buildQrisPayload(invoiceCode: string, amount: number, teamName: string): string {
  const cleanTeam = teamName.replace(/[^a-zA-Z0-9 ]/g, '').slice(0, 20).toUpperCase() || 'TIM B2';
  const amountStr = String(amount);
  const tag59 = `5913B2 MINISOCCER`;
  const tag62 = `62${String(invoiceCode.length + 4).padStart(2, '0')}01${String(invoiceCode.length).padStart(2, '0')}${invoiceCode}`;
  return `00020101021226580014ID.CO.QRIS.WWW01189360091400002485200208${invoiceCode.slice(-8)}0303UME52047941530336054${String(amountStr.length).padStart(2, '0')}${amountStr}5802ID${tag59}6007JAKARTA${tag62}6304${cleanTeam.slice(0, 4)}`;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  app.post('/api/payments/create', (req, res) => {
    const { teamName, packageType, paymentMethod } = req.body ?? {};

    if (typeof teamName !== 'string' || teamName.trim().length < 2) {
      return res.status(400).json({ error: 'Nama tim wajib diisi minimal 2 karakter.' });
    }
    if (!PACKAGE_PRICING[packageType]) {
      return res.status(400).json({ error: 'Paket registrasi tidak valid.' });
    }
    if (!['QRIS', 'VA_BCA', 'VA_MANDIRI', 'VA_BRI'].includes(paymentMethod)) {
      return res.status(400).json({ error: 'Metode pembayaran tidak valid.' });
    }

    const amount = PACKAGE_PRICING[packageType];
    const randSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    const invoiceCode = `B2-INV-${Date.now().toString().slice(-6)}-${randSuffix}`;

    let paymentTarget = '';
    if (paymentMethod === 'QRIS') {
      paymentTarget = buildQrisPayload(invoiceCode, amount, teamName);
    } else {
      const prefix = VA_PREFIXES[paymentMethod] || '39012';
      const digits = `${Date.now().toString().slice(-6)}${Math.floor(1000 + Math.random() * 9000)}`;
      paymentTarget = `${prefix}${digits}`;
    }

    const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();

    return res.json({
      invoiceCode,
      amount,
      paymentMethod,
      paymentTarget,
      expiresAt,
    });
  });

  app.post('/api/payments/verify', (req, res) => {
    const { invoiceCode, paymentMethod, amount } = req.body ?? {};

    if (typeof invoiceCode !== 'string' || !invoiceCode.startsWith('B2-INV-')) {
      return res.status(400).json({ error: 'Kode invoice tidak valid.' });
    }
    if (!['QRIS', 'VA_BCA', 'VA_MANDIRI', 'VA_BRI'].includes(paymentMethod)) {
      return res.status(400).json({ error: 'Metode pembayaran tidak valid.' });
    }
    if (amount !== 350000 && amount !== 750000) {
      return res.status(400).json({ error: 'Nominal pembayaran tidak sesuai.' });
    }

    const hash = crypto
      .createHash('sha256')
      .update(`${invoiceCode}:${paymentMethod}:${amount}`)
      .digest('hex')
      .slice(0, 8)
      .toUpperCase();

    const paymentRef = `B2PAY-${paymentMethod.replace('VA_', '')}-${hash}`;

    return res.json({
      verified: true,
      invoiceCode,
      paymentRef,
      paidAt: new Date().toISOString(),
    });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`B2 Minisoccer server running on http://localhost:${PORT}`);
  });
}

startServer();
