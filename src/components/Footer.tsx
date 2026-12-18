import { B2_ASSETS } from '../data/b2Data';

export function Footer() {
  return (
    <footer className="bg-[#08080A] border-t border-white/10 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="flex items-center gap-3.5">
          <img
            src={B2_ASSETS.logo}
            alt="Logo Basement 2 Society"
            className="w-10 h-10 rounded-full object-cover shrink-0"
          />
          <div>
            <p className="font-display text-xl font-extrabold uppercase tracking-wide text-white">
              B2 Minisoccer
            </p>
            <p className="text-xs text-zinc-400">
              Basement 2 Society · Building Bonds Through Sportsmanship
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs text-zinc-400">
          <a href="#profil" className="hover:text-white transition-colors">
            Profil B2
          </a>
          <a href="#jadwal" className="hover:text-white transition-colors">
            Jadwal Tanding
          </a>
          <a href="#klasemen" className="hover:text-white transition-colors">
            Klasemen
          </a>
          <a href="#pendaftaran" className="hover:text-white transition-colors">
            Pendaftaran
          </a>
        </div>

        <div className="text-xs text-zinc-400 space-y-1 md:text-right">
          <p>Instagram: @basement2society · Email: basement2society@gmail.com</p>
          <p>Official Venue: Accola Sport Center · Main Partner: Apotek Sinar Usada</p>
        </div>
      </div>
    </footer>
  );
}
