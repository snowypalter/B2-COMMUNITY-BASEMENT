import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { B2_ASSETS } from '../data/b2Data';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: 'Profil B2', href: '#profil' },
    { label: 'Jadwal Tanding', href: '#jadwal' },
    { label: 'Klasemen', href: '#klasemen' },
    { label: 'Pendaftaran', href: '#pendaftaran' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#0B0B0E]/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#top"
          className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8252B] rounded-md"
        >
          <img
            src={B2_ASSETS.logo}
            alt="Logo Basement 2 Society"
            className="w-9 h-9 rounded-full object-cover shrink-0"
          />
          <span className="font-display text-xl font-extrabold tracking-wide uppercase text-white">
            B2 Minisoccer
          </span>
        </a>

        {/* Zone 2: Clean single-line navigation links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-300">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-white transition-colors duration-150 whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-[#D8252B]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#pendaftaran"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-bold uppercase tracking-wider text-white bg-[#D8252B] hover:bg-[#B91C1C] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Daftar Tim
          </a>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            className="md:hidden p-2.5 text-zinc-300 hover:text-white rounded-lg border border-white/10"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-[#121216] border-b border-white/10 px-4 py-4 space-y-2">
          {navItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="block py-2.5 px-3 text-sm font-medium text-zinc-200 hover:text-white hover:bg-white/5 rounded-lg"
            >
              {item.label}
            </a>
          ))}
          <a
            href="#pendaftaran"
            onClick={() => setMobileOpen(false)}
            className="block w-full text-center py-2.5 px-4 text-sm font-bold uppercase tracking-wider text-white bg-[#D8252B] hover:bg-[#B91C1C] rounded-lg"
          >
            Daftar Tim
          </a>
        </div>
      )}
    </header>
  );
}
