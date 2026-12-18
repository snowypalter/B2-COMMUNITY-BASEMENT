import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { B2_ASSETS } from '../data/b2Data';

export function HeroSection() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <section id="top" className="relative overflow-hidden border-b border-white/10">
      <div className="relative min-h-[540px] lg:min-h-[600px] flex items-center">
        {/* Background Visual */}
        <div className="absolute inset-0 bg-[#140709]">
          {!imgFailed && (
            <img
              src={B2_ASSETS.heroPitch}
              alt="Lapangan B2 Minisoccer saat malam di bawah lampu stadion"
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-center opacity-65"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0E] via-[#0B0B0E]/85 to-[#7F1D1D]/45" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0E] via-transparent to-black/30" />
        </div>

        {/* Hero Foreground */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-8 space-y-6">
              <div className="flex items-center gap-3 text-xs sm:text-sm text-zinc-300">
                <span>@basement2society</span>
                <span aria-hidden="true">·</span>
                <span>Accola Sport Center</span>
                <span aria-hidden="true">·</span>
                <span>Pendaftaran Vol.IV Dibuka</span>
              </div>

              <div className="space-y-2">
                <p className="font-script text-2xl sm:text-3xl text-amber-400">
                  Building Bonds Through Sportsmanship
                </p>
                <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold uppercase tracking-tight leading-[0.95] text-white text-balance">
                  Fun Minisoccer Bahkan <span className="text-[#EF4444]">Basement 2 Society</span>
                </h1>
              </div>

              <p className="text-base sm:text-lg text-zinc-300 max-w-2xl leading-relaxed">
                Website profil resmi komunitas B2 Minisoccer untuk melihat arsip turnamen, daftar
                tim peserta, klasemen, jadwal tanding, serta pendaftaran tim edisi terbaru secara
                langsung.
              </p>

              <div className="flex flex-wrap items-center gap-5 pt-2">
                <a
                  href="#pendaftaran"
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#D8252B] hover:bg-[#B91C1C] text-white text-sm font-bold uppercase tracking-wider rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0"
                >
                  <span>Daftar Tim Sekarang</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#profil"
                  className="text-sm font-semibold text-zinc-200 hover:text-white underline underline-offset-4 decoration-white/30 hover:decoration-[#D8252B] transition-colors whitespace-nowrap shrink-0"
                >
                  Lihat Profil &amp; Arsip Vol.III
                </a>
              </div>
            </div>

            {/* Right Emblem Card */}
            <div className="lg:col-span-4 flex justify-start lg:justify-end">
              <div className="w-full max-w-xs bg-[#141418]/90 backdrop-blur-md border border-white/15 rounded-2xl p-6 text-center">
                <img
                  src={B2_ASSETS.logo}
                  alt="Emblem Resmi Basement 2 Society"
                  className="w-32 h-32 mx-auto rounded-full object-cover mb-5"
                />
                <p className="font-script text-xl text-amber-400">Confirm to join</p>
                <p className="font-display text-2xl font-bold uppercase tracking-wide text-white mt-0.5">
                  B2 League Vol.IV
                </p>
                <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-zinc-400">
                  <span>Target Kompetisi</span>
                  <span className="font-mono font-semibold text-white tabular-nums">8 Tim · 2 Grup</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4-Column Summary Strip below Hero */}
      <div className="bg-[#111115] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs text-zinc-400">Komunitas Resmi</p>
            <p className="font-display text-lg font-bold uppercase tracking-wide text-white mt-0.5">
              @basement2society
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-400">Official Venue Partner</p>
            <p className="font-display text-lg font-bold uppercase tracking-wide text-white mt-0.5">
              Accola Sport Center
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-400">Juara Bertahan Vol.III</p>
            <p className="font-display text-lg font-bold uppercase tracking-wide text-amber-400 mt-0.5">
              Asal Kumpul FC
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-400">Registrasi &amp; Pembayaran</p>
            <p className="font-display text-lg font-bold uppercase tracking-wide text-white mt-0.5">
              QRIS &amp; Virtual Account
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
