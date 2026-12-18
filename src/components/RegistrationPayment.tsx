import { User } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  LogIn,
  LogOut,
  Plus,
  QrCode,
  Receipt,
  RefreshCw,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { useEffect, useState } from 'react';
import { B2_ASSETS, B2_CONTACT, PACKAGE_OPTIONS, PAYMENT_METHODS } from '../data/b2Data';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  ConfirmedTeam,
  PackageType,
  PaymentMethod,
  RegistrationRecord,
  TeamCategory,
} from '../types';

interface RegistrationPaymentProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  confirmedTeams: ConfirmedTeam[];
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onPublishConfirmedTeam: (team: Omit<ConfirmedTeam, 'id'>) => Promise<void>;
}

const LOCAL_REGS_KEY = 'b2_minisoccer_local_registrations_v1';

function formatRupiah(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function readLocalRegistrations(): RegistrationRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_REGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalRegistrations(items: RegistrationRecord[]) {
  try {
    localStorage.setItem(LOCAL_REGS_KEY, JSON.stringify(items.slice(0, 20)));
  } catch {
    // Ignore storage quota errors
  }
}

export function RegistrationPayment({
  user,
  authReady,
  isAdmin,
  confirmedTeams,
  onSignIn,
  onSignOut,
  onPublishConfirmedTeam,
}: RegistrationPaymentProps) {
  const [teamName, setTeamName] = useState('');
  const [shortCode, setShortCode] = useState('');
  const [category, setCategory] = useState<TeamCategory>('Umum');
  const [captainName, setCaptainName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [playerCount, setPlayerCount] = useState(10);
  const [packageType, setPackageType] = useState<PackageType>('REGULAR');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('QRIS');

  const [submitting, setSubmitting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [publishingId, setPublishingId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const [copiedText, setCopiedText] = useState('');

  const [activeReg, setActiveReg] = useState<RegistrationRecord | null>(null);
  const [localRegs, setLocalRegs] = useState<RegistrationRecord[]>(() => readLocalRegistrations());
  const [cloudRegs, setCloudRegs] = useState<RegistrationRecord[]>([]);
  const [countdownSec, setCountdownSec] = useState(900);

  // Sync Firestore registrations ONLY when signed in
  useEffect(() => {
    if (!authReady || !user?.uid) {
      setCloudRegs([]);
      return;
    }

    const path = 'registrations';
    const regQuery = isAdmin
      ? query(collection(db, path), limit(50))
      : query(collection(db, path), where('ownerId', '==', user.uid), limit(20));

    const unsubscribe = onSnapshot(
      regQuery,
      (snapshot) => {
        const items: RegistrationRecord[] = snapshot.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<RegistrationRecord, 'id'>),
        }));
        setCloudRegs(items);
        if (activeReg?.id) {
          const updated = items.find((item) => item.id === activeReg.id);
          if (updated) {
            setActiveReg(updated);
          }
        }
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      }
    );

    return unsubscribe;
  }, [authReady, user?.uid, isAdmin, activeReg?.id]);

  // Countdown for pending invoice
  useEffect(() => {
    if (!activeReg || activeReg.paymentStatus !== 'PENDING') return;
    const timer = setInterval(() => {
      setCountdownSec((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeReg?.id, activeReg?.paymentStatus]);

  const handleCopy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedText(label);
      setTimeout(() => setCopiedText(''), 2000);
    } catch {
      // Clipboard blocked in restricted frame
    }
  };

  const handleCreateRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanTeam = teamName.trim().slice(0, 60);
    const cleanCode = shortCode.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);
    const cleanCaptain = captainName.trim().slice(0, 60);
    const cleanWa = whatsapp.trim().replace(/[^0-9+\- ]/g, '').slice(0, 20);

    if (cleanTeam.length < 2) {
      setFormError('Nama tim minimal 2 karakter.');
      return;
    }
    if (cleanCode.length < 2) {
      setFormError('Kode tim minimal 2 huruf/angka (contoh: FC, S1, TI).');
      return;
    }
    if (cleanCaptain.length < 2) {
      setFormError('Nama kapten wajib diisi.');
      return;
    }
    if (cleanWa.length < 8) {
      setFormError('Nomor WhatsApp aktif minimal 8 digit.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/payments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          teamName: cleanTeam,
          packageType,
          paymentMethod,
        }),
      });

      const invoiceData = await res.json();
      if (!res.ok) {
        setFormError(invoiceData.error || 'Gagal membuat tagihan pembayaran.');
        return;
      }

      const regId = `reg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const baseRecord: RegistrationRecord = {
        id: regId,
        ownerId: user?.uid || 'guest_local',
        ownerEmail: user?.email || 'tamu@basement2society.id',
        teamName: cleanTeam,
        shortCode: cleanCode,
        category,
        captainName: cleanCaptain,
        whatsapp: cleanWa,
        playerCount: Math.min(14, Math.max(7, Number(playerCount) || 10)),
        packageType,
        amount: invoiceData.amount,
        paymentMethod,
        paymentStatus: 'PENDING',
        invoiceCode: invoiceData.invoiceCode,
        paymentTarget: invoiceData.paymentTarget,
        paymentRef: '',
      };

      // Always save locally so IG/WA in-app browser users never lose their invoice
      const nextLocal = [baseRecord, ...localRegs];
      setLocalRegs(nextLocal);
      writeLocalRegistrations(nextLocal);

      // Additionally save to Firestore if signed in with Google
      if (user?.uid && user.emailVerified) {
        const firestorePayload: RegistrationRecord = {
          ownerId: user.uid,
          ownerEmail: user.email || 'member@basement2society.id',
          teamName: baseRecord.teamName,
          shortCode: baseRecord.shortCode,
          category: baseRecord.category,
          captainName: baseRecord.captainName,
          whatsapp: baseRecord.whatsapp,
          playerCount: baseRecord.playerCount,
          packageType: baseRecord.packageType,
          amount: baseRecord.amount,
          paymentMethod: baseRecord.paymentMethod,
          paymentStatus: 'PENDING',
          invoiceCode: baseRecord.invoiceCode,
          paymentTarget: baseRecord.paymentTarget,
          paymentRef: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        const path = `registrations/${regId}`;
        try {
          await setDoc(doc(db, 'registrations', regId), firestorePayload);
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, path);
        }
      }

      setActiveReg(baseRecord);
      setCountdownSec(900);
      setTeamName('');
      setShortCode('');
      setCaptainName('');
      setWhatsapp('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Terjadi kesalahan jaringan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyPayment = async (reg: RegistrationRecord) => {
    if (!reg.id || reg.paymentStatus !== 'PENDING') return;
    setVerifying(true);
    setFormError('');

    try {
      const res = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoiceCode: reg.invoiceCode,
          paymentMethod: reg.paymentMethod,
          amount: reg.amount,
        }),
      });
      const result = await res.json();
      if (!res.ok || !result.verified) {
        setFormError(result.error || 'Verifikasi pembayaran belum berhasil.');
        return;
      }

      const updatedLocal = localRegs.map((item) =>
        item.id === reg.id
          ? { ...item, paymentStatus: 'PAID' as const, paymentRef: result.paymentRef }
          : item
      );
      setLocalRegs(updatedLocal);
      writeLocalRegistrations(updatedLocal);

      if (user?.uid && reg.ownerId === user.uid) {
        const path = `registrations/${reg.id}`;
        try {
          await updateDoc(doc(db, 'registrations', reg.id), {
            paymentStatus: 'PAID',
            paymentRef: result.paymentRef,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }

      setActiveReg({
        ...reg,
        paymentStatus: 'PAID',
        paymentRef: result.paymentRef,
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal menghubungi layanan verifikasi.');
    } finally {
      setVerifying(false);
    }
  };

  const handlePublishTeam = async (reg: RegistrationRecord) => {
    if (!isAdmin || !reg.id) return;
    setPublishingId(reg.id);
    try {
      await onPublishConfirmedTeam({
        teamName: reg.teamName,
        shortCode: reg.shortCode,
        category: reg.category,
        edition: 'Vol.IV',
        playerCount: reg.playerCount,
      });
    } finally {
      setPublishingId(null);
    }
  };

  // Combine cloud + local registrations without duplicates
  const mergedRegistrations = (() => {
    const map = new Map<string, RegistrationRecord>();
    for (const item of cloudRegs) {
      if (item.id) map.set(item.id, item);
    }
    for (const item of localRegs) {
      if (item.id && !map.has(item.id)) map.set(item.id, item);
    }
    return Array.from(map.values());
  })();

  const selectedPkg = PACKAGE_OPTIONS.find((p) => p.id === packageType) || PACKAGE_OPTIONS[0];
  const mins = String(Math.floor(countdownSec / 60)).padStart(2, '0');
  const secs = String(countdownSec % 60).padStart(2, '0');

  return (
    <section id="pendaftaran" className="py-16 lg:py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-script text-2xl text-amber-400">Confirm to Join</p>
            <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white">
              Pendaftaran &amp; Pembayaran
            </h2>
            <p className="text-sm text-zinc-400 mt-1 max-w-2xl">
              Isi formulir langsung tanpa perlu login. Tagihan QRIS atau Virtual Account dibuat
              instan lengkap dengan tiket digital tim Anda.
            </p>
          </div>

          {authReady && (
            <div className="flex items-center gap-3 self-start md:self-auto">
              {user ? (
                <div className="flex items-center gap-3 bg-[#141419] border border-white/10 rounded-xl px-4 py-2">
                  <div className="text-right">
                    <p className="text-xs font-semibold text-white truncate max-w-[160px]">
                      {user.displayName || user.email}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      {isAdmin ? 'Admin Komunitas' : 'Sinkronisasi Cloud Aktif'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={onSignOut}
                    className="p-2 text-zinc-400 hover:text-white rounded-lg border border-white/10 cursor-pointer"
                    aria-label="Keluar akun"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#141419] hover:bg-white/10 border border-white/15 text-zinc-200 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Masuk Admin / Sinkron Cloud</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Registration Form or Active Invoice */}
          <div className="lg:col-span-7 bg-[#141419] border border-white/10 rounded-2xl p-6 sm:p-8">
            {activeReg ? (
              /* Active Automated Payment / Digital Ticket View */
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/10">
                  <div>
                    <p className="text-xs text-zinc-400">Kode Tagihan</p>
                    <p className="font-mono text-lg font-bold text-white tabular-nums">
                      {activeReg.invoiceCode}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    {activeReg.paymentStatus === 'PAID' ? (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Terverifikasi</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-400 tabular-nums">
                        <Clock className="w-4 h-4" />
                        <span>Menunggu Pembayaran · {mins}:{secs}</span>
                      </span>
                    )}
                  </div>
                </div>

                {activeReg.paymentStatus === 'PAID' ? (
                  /* Verified E-Ticket */
                  <div className="bg-gradient-to-br from-[#B91C1C] to-[#7F1115] rounded-xl p-6 text-white space-y-5 border border-white/15">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-script text-2xl text-amber-300">Confirm to join</p>
                        <h3 className="font-display text-3xl font-extrabold uppercase">
                          {activeReg.teamName} ({activeReg.shortCode})
                        </h3>
                      </div>
                      <img
                        src={B2_ASSETS.logo}
                        alt="B2 Logo"
                        className="w-12 h-12 rounded-full object-cover"
                      />
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 py-4 border-y border-white/20 text-xs">
                      <div>
                        <p className="text-white/70">Kapten Tim</p>
                        <p className="font-semibold text-sm mt-0.5">{activeReg.captainName}</p>
                      </div>
                      <div>
                        <p className="text-white/70">Kategori &amp; Skuad</p>
                        <p className="font-semibold text-sm mt-0.5">
                          {activeReg.category} · {activeReg.playerCount} Pemain
                        </p>
                      </div>
                      <div>
                        <p className="text-white/70">Referensi Tiket</p>
                        <p className="font-mono font-bold text-sm mt-0.5 tabular-nums">
                          {activeReg.paymentRef}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <p className="text-xs text-white/80">Total Paket</p>
                        <p className="font-mono text-xl font-bold tabular-nums">
                          {formatRupiah(activeReg.amount)}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href={`mailto:${B2_CONTACT.email}?subject=${encodeURIComponent(
                            `Konfirmasi Tim ${activeReg.teamName} (${activeReg.invoiceCode})`
                          )}&body=${encodeURIComponent(
                            `Tim: ${activeReg.teamName} (${activeReg.shortCode})\nKapten: ${activeReg.captainName}\nWhatsApp: ${activeReg.whatsapp}\nKode Tagihan: ${activeReg.invoiceCode}\nRef: ${activeReg.paymentRef}`
                          )}`}
                          className="px-4 py-2 bg-black/30 hover:bg-black/50 text-white text-xs font-semibold rounded-lg border border-white/20 transition-colors"
                        >
                          Kirim ke Panitia
                        </a>
                        <button
                          type="button"
                          onClick={() => setActiveReg(null)}
                          className="px-4 py-2 bg-white text-zinc-900 hover:bg-zinc-200 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                        >
                          Daftarkan Tim Lain
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Pending Payment Checkout */
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center bg-[#0B0B0E] border border-white/10 rounded-xl p-5">
                      {activeReg.paymentMethod === 'QRIS' ? (
                        <div className="flex flex-col items-center justify-center bg-white rounded-xl p-4">
                          <QRCodeSVG value={activeReg.paymentTarget} size={172} />
                          <p className="text-[11px] font-bold text-zinc-800 mt-2 tracking-wide">
                            QRIS · B2 MINISOCCER
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <p className="text-xs text-zinc-400">Nomor Virtual Account</p>
                          <div className="flex items-center justify-between gap-2 bg-[#141419] border border-white/15 rounded-lg px-3.5 py-3">
                            <span className="font-mono text-lg font-bold text-white tabular-nums">
                              {activeReg.paymentTarget}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(activeReg.paymentTarget, 'va')}
                              className="text-xs text-zinc-300 hover:text-white inline-flex items-center gap-1 cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>{copiedText === 'va' ? 'Tersalin' : 'Salin'}</span>
                            </button>
                          </div>
                          <p className="text-xs text-zinc-400">
                            Transfer sesuai nominal tagihan agar verifikasi invoice berjalan lancar.
                          </p>
                        </div>
                      )}

                      <div className="space-y-3">
                        <div>
                          <p className="text-xs text-zinc-400">Tim Terdaftar</p>
                          <p className="font-display text-2xl font-bold uppercase text-white">
                            {activeReg.teamName} ({activeReg.shortCode})
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-zinc-400">Total Tagihan</p>
                          <p className="font-mono text-2xl font-bold text-[#EF4444] tabular-nums">
                            {formatRupiah(activeReg.amount)}
                          </p>
                        </div>
                        <p className="text-xs text-zinc-400 leading-relaxed">
                          Mode uji coba verifikasi otomatis aktif. Untuk pembayaran riil, kirimkan
                          kode tagihan &amp; bukti transfer ke panitia melalui {B2_CONTACT.email}.
                        </p>
                      </div>
                    </div>

                    {formError && (
                      <p className="text-sm text-[#EF4444] bg-[#EF4444]/10 border border-[#EF4444]/30 rounded-lg px-4 py-2.5">
                        {formError}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveReg(null)}
                        className="px-4 py-2.5 text-xs font-semibold text-zinc-300 hover:text-white border border-white/15 rounded-lg cursor-pointer"
                      >
                        Kembali ke Form
                      </button>
                      <button
                        type="button"
                        disabled={verifying}
                        onClick={() => handleVerifyPayment(activeReg)}
                        className="inline-flex items-center gap-2 px-5 py-3 bg-[#D8252B] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                      >
                        <RefreshCw className={`w-4 h-4 ${verifying ? 'animate-spin' : ''}`} />
                        <span>
                          {verifying ? 'Memverifikasi...' : 'Simulasi Verifikasi Pembayaran'}
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Open Registration Form (No Login Wall!) */
              <form onSubmit={handleCreateRegistration} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-8">
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      Nama Tim
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      placeholder="Contoh: Asal Kumpul FC"
                      value={teamName}
                      onChange={(e) => setTeamName(e.target.value)}
                      className="w-full bg-[#0B0B0E] border border-white/15 focus:border-[#D8252B] focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      Kode Tim (2–4 Huruf)
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={5}
                      placeholder="Contoh: FC"
                      value={shortCode}
                      onChange={(e) => setShortCode(e.target.value.toUpperCase())}
                      className="w-full bg-[#0B0B0E] border border-white/15 focus:border-[#D8252B] focus:outline-none rounded-lg px-3.5 py-2.5 text-sm font-mono uppercase text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      Kategori Komunitas
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as TeamCategory)}
                      className="w-full bg-[#0B0B0E] border border-white/15 focus:border-[#D8252B] focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white"
                    >
                      <option value="Umum">Umum</option>
                      <option value="Alumni">Alumni</option>
                      <option value="S1">S1</option>
                      <option value="D3">D3</option>
                      <option value="Profesi">Profesi</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      Nama Kapten
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={60}
                      placeholder="Nama lengkap kapten"
                      value={captainName}
                      onChange={(e) => setCaptainName(e.target.value)}
                      className="w-full bg-[#0B0B0E] border border-white/15 focus:border-[#D8252B] focus:outline-none rounded-lg px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      No. WhatsApp Kapten
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={20}
                      placeholder="0812xxxxxxxx"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      className="w-full bg-[#0B0B0E] border border-white/15 focus:border-[#D8252B] focus:outline-none rounded-lg px-3.5 py-2.5 text-sm font-mono text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Jumlah Pemain (7–14 Pemain)
                  </label>
                  <input
                    type="number"
                    min={7}
                    max={14}
                    value={playerCount}
                    onChange={(e) => setPlayerCount(Number(e.target.value))}
                    className="w-32 bg-[#0B0B0E] border border-white/15 focus:border-[#D8252B] focus:outline-none rounded-lg px-3.5 py-2 text-sm font-mono text-white tabular-nums"
                  />
                </div>

                {/* Package Selector */}
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-zinc-300">Pilih Paket Registrasi</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {PACKAGE_OPTIONS.map((pkg) => {
                      const active = packageType === pkg.id;
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => setPackageType(pkg.id)}
                          className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#D8252B]/15 border-[#D8252B]'
                              : 'bg-[#0B0B0E] border-white/10 hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-lg font-bold uppercase text-white">
                              {pkg.name}
                            </span>
                            <span className="font-mono text-sm font-bold text-amber-400 tabular-nums">
                              {formatRupiah(pkg.price)}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">
                            {pkg.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Payment Method Selector */}
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-zinc-300">Metode Pembayaran</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PAYMENT_METHODS.map((method) => {
                      const active = paymentMethod === method.id;
                      return (
                        <button
                          key={method.id}
                          type="button"
                          onClick={() => setPaymentMethod(method.id)}
                          className={`text-left p-3.5 rounded-xl border transition-colors flex items-start gap-3 cursor-pointer ${
                            active
                              ? 'bg-[#D8252B]/15 border-[#D8252B]'
                              : 'bg-[#0B0B0E] border-white/10 hover:border-white/25'
                          }`}
                        >
                          {method.id === 'QRIS' ? (
                            <QrCode className="w-4 h-4 text-[#EF4444] mt-0.5 shrink-0" />
                          ) : (
                            <CreditCard className="w-4 h-4 text-[#EF4444] mt-0.5 shrink-0" />
                          )}
                          <div>
                            <p className="text-sm font-semibold text-white">{method.label}</p>
                            <p className="text-[11px] text-zinc-400 mt-0.5">{method.subtitle}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {formError && (
                  <p className="text-sm text-[#EF4444] bg-[#EF4444]/10 border border-[#EF4444]/30 rounded-lg px-4 py-2.5">
                    {formError}
                  </p>
                )}

                <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-zinc-400">Total Tagihan</p>
                    <p className="font-mono text-2xl font-bold text-white tabular-nums">
                      {formatRupiah(selectedPkg.price)}
                    </p>
                  </div>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-3.5 bg-[#D8252B] hover:bg-[#B91C1C] disabled:opacity-60 text-white text-sm font-bold uppercase tracking-wider rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {submitting ? 'Membuat Tagihan...' : 'Buat Tagihan Pembayaran'}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right Column: Ticket History & Admin Approval */}
          <div className="lg:col-span-5 bg-[#141419] border border-white/10 rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="font-display text-2xl font-bold uppercase text-white">
                  {isAdmin ? 'Semua Registrasi Tim' : 'Tiket & Riwayat Pendaftaran'}
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {isAdmin
                    ? 'Admin dapat mempublikasikan tim terkonfirmasi ke etalase profil'
                    : 'Invoice tersimpan di perangkat Anda dan dapat disinkronkan'}
                </p>
              </div>
              <Receipt className="w-5 h-5 text-zinc-400 shrink-0" />
            </div>

            {mergedRegistrations.length === 0 ? (
              <p className="text-sm text-zinc-400 py-6 text-center">
                Belum ada pendaftaran di perangkat ini. Isi formulir di sebelah kiri untuk membuat
                tagihan QRIS atau Virtual Account.
              </p>
            ) : (
              <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                {mergedRegistrations.map((reg) => {
                  const alreadyConfirmed = confirmedTeams.some(
                    (ct) => ct.teamName.toLowerCase() === reg.teamName.toLowerCase()
                  );
                  return (
                    <div
                      key={reg.id}
                      className="bg-[#0B0B0E] border border-white/10 rounded-xl p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-display text-xl font-bold uppercase text-white">
                            {reg.teamName} ({reg.shortCode})
                          </p>
                          <p className="text-xs text-zinc-400">
                            {reg.captainName} · {reg.category} · {reg.playerCount} pemain
                          </p>
                        </div>
                        <span
                          className={`text-xs font-bold uppercase tracking-wider whitespace-nowrap shrink-0 ${
                            reg.paymentStatus === 'PAID'
                              ? 'text-emerald-400'
                              : reg.paymentStatus === 'EXPIRED'
                                ? 'text-zinc-500'
                                : 'text-amber-400'
                          }`}
                        >
                          {reg.paymentStatus === 'PAID'
                            ? 'Terverifikasi'
                            : reg.paymentStatus === 'EXPIRED'
                              ? 'Kedaluwarsa'
                              : 'Menunggu'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-2 border-t border-white/10">
                        <span className="font-mono text-zinc-400 tabular-nums">
                          {reg.invoiceCode}
                        </span>
                        <span className="font-mono font-semibold text-white tabular-nums">
                          {formatRupiah(reg.amount)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <span className="text-[11px] text-zinc-400">{reg.paymentMethod}</span>
                        <div className="flex items-center gap-3">
                          {isAdmin && !alreadyConfirmed && (
                            <button
                              type="button"
                              disabled={publishingId === reg.id}
                              onClick={() => handlePublishTeam(reg)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>
                                {publishingId === reg.id ? 'Menyimpan...' : 'Tampilkan di Profil'}
                              </span>
                            </button>
                          )}
                          {isAdmin && alreadyConfirmed && (
                            <span className="text-[11px] font-semibold text-emerald-400">
                              Sudah di Etalase
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => setActiveReg(reg)}
                            className="text-xs font-semibold text-[#EF4444] hover:text-white transition-colors cursor-pointer"
                          >
                            {reg.paymentStatus === 'PAID'
                              ? 'Lihat E-Tiket'
                              : 'Lanjutkan Pembayaran'}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
