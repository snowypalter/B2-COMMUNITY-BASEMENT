import {
  Check,
  ExternalLink,
  Instagram,
  Mail,
  MapPin,
  ShieldAlert,
  Trophy,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import {
  B2_ASSETS,
  B2_CONTACT,
  COMMUNITY_EDITIONS,
  COMMUNITY_RULES,
  OFFICIAL_PARTNERS,
  VOL3_AWARDS,
  VOL3_CONFIRMED_TEAMS,
} from '../data/b2Data';
import type { ConfirmedTeam } from '../types';

interface CommunityProfileProps {
  confirmedTeams: ConfirmedTeam[];
}

export function CommunityProfile({ confirmedTeams }: CommunityProfileProps) {
  const [selectedEdition, setSelectedEdition] = useState(COMMUNITY_EDITIONS[0].id);
  const [lineupTab, setLineupTab] = useState<'vol4' | 'vol3'>('vol4');
  const [actionImgFailed, setActionImgFailed] = useState(false);
  const [venueImgFailed, setVenueImgFailed] = useState(false);

  const activeEdition =
    COMMUNITY_EDITIONS.find((ed) => ed.id === selectedEdition) || COMMUNITY_EDITIONS[0];

  const displayedTeams = lineupTab === 'vol4' ? confirmedTeams : VOL3_CONFIRMED_TEAMS;

  return (
    <section id="profil" className="py-16 lg:py-24 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Section Header + Community Story */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-3">
              <p className="font-script text-2xl text-amber-400">Tentang Komunitas</p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white text-balance">
                Profil Basement 2 Society
              </h2>
              <p className="text-base text-zinc-300 leading-relaxed max-w-2xl">
                Berawal dari perkumpulan rutin di ruang basement,{' '}
                <strong className="text-white">Basement 2 Society (B2)</strong> tumbuh menjadi
                komunitas minisoccer lintas angkatan, fakultas kesehatan, dan alumni. Mengusung
                semangat <em className="text-zinc-200">Building Bonds Through Sportsmanship</em>,
                setiap edisi Fun Minisoccer Bahkan menggabungkan kompetisi sehat dan hiburan malam
                komunitas.
              </p>
            </div>

            {/* Contact & Official Links Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <a
                href={B2_CONTACT.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#141419] border border-white/10 hover:border-[#D8252B]/60 rounded-xl p-4 transition-colors block"
              >
                <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Instagram className="w-4 h-4 text-[#EF4444]" />
                    <span>Instagram Resmi</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-500" />
                </div>
                <p className="text-sm font-semibold text-white">{B2_CONTACT.instagramHandle}</p>
                <p className="text-xs text-zinc-400 mt-0.5 tabular-nums">
                  72 postingan · 150 pengikut
                </p>
              </a>

              <a
                href={B2_CONTACT.venueMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-[#141419] border border-white/10 hover:border-[#D8252B]/60 rounded-xl p-4 transition-colors block"
              >
                <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#EF4444]" />
                    <span>Lokasi Venue</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-500" />
                </div>
                <p className="text-sm font-semibold text-white">{B2_CONTACT.venueName}</p>
                <p className="text-xs text-[#EF4444] mt-0.5">Buka di Google Maps</p>
              </a>

              <a
                href={`mailto:${B2_CONTACT.email}`}
                className="bg-[#141419] border border-white/10 hover:border-[#D8252B]/60 rounded-xl p-4 transition-colors block"
              >
                <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="w-4 h-4 text-[#EF4444]" />
                    <span>Kontak &amp; Sponsor</span>
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-zinc-500" />
                </div>
                <p className="text-sm font-semibold text-white truncate">{B2_CONTACT.email}</p>
                <p className="text-xs text-zinc-400 mt-0.5">Kemitraan &amp; Info Komunitas</p>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[280px] rounded-2xl overflow-hidden border border-white/10 bg-gradient-to-br from-[#7F1D1D] to-[#141419]">
              {!actionImgFailed && (
                <img
                  src={B2_ASSETS.matchdayAction}
                  alt="Selebrasi kebersamaan pemain B2 Minisoccer"
                  referrerPolicy="no-referrer"
                  onError={() => setActionImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="absolute bottom-0 inset-x-0 p-6">
                <p className="font-script text-xl text-amber-400">Recap Moments</p>
                <p className="font-display text-2xl font-bold uppercase text-white">
                  Atmosfer Matchday B2 &amp; Live DJ Set
                </p>
                <p className="text-xs text-zinc-300 mt-1">
                  Special Guest: Seger Waras Society · Accola Sport Center
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Official Partners & Sponsors */}
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="text-xs text-zinc-400">Ekosistem Komunitas</p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase text-white">
                Partner &amp; Sponsor Resmi
              </h3>
            </div>
            <p className="text-xs text-zinc-400">
              Terbuka untuk kolaborasi brand edisi Vol.IV melalui {B2_CONTACT.email}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {OFFICIAL_PARTNERS.map((partner) => (
              <div
                key={partner.name}
                className="bg-[#141419] border border-white/10 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-amber-400">{partner.role}</p>
                  <h4 className="font-display text-2xl font-bold uppercase text-white">
                    {partner.name}
                  </h4>
                  <p className="text-sm text-zinc-400 leading-relaxed">{partner.detail}</p>
                </div>
                {partner.actionUrl ? (
                  <a
                    href={partner.actionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#EF4444] hover:text-white transition-colors w-fit"
                  >
                    <span>{partner.actionLabel}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="text-xs text-zinc-500">{partner.actionLabel}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Confirm to Join / Team Lineup Showcase */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-script text-2xl text-amber-400">Confirm to Join</p>
              <h3 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-white">
                Daftar Tim &amp; Skuad Komunitas
              </h3>
            </div>

            <div className="flex items-center gap-1 bg-[#141419] p-1 rounded-lg border border-white/10 self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setLineupTab('vol4')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  lineupTab === 'vol4'
                    ? 'bg-[#D8252B] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Tim Vol.IV ({confirmedTeams.length})
              </button>
              <button
                type="button"
                onClick={() => setLineupTab('vol3')}
                className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  lineupTab === 'vol3'
                    ? 'bg-[#D8252B] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                Skuad Vol.III ({VOL3_CONFIRMED_TEAMS.length})
              </button>
            </div>
          </div>

          {displayedTeams.length === 0 ? (
            <div className="bg-[#141419] border border-white/10 rounded-2xl p-8 sm:p-10 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div className="space-y-1.5 text-center sm:text-left">
                <p className="font-script text-xl text-amber-400">Open Slot Vol.IV</p>
                <h4 className="font-display text-2xl font-bold uppercase text-white">
                  Belum Ada Tim Terkonfirmasi untuk Vol.IV
                </h4>
                <p className="text-sm text-zinc-400 max-w-xl">
                  Pendaftaran tim edisi terbaru sedang dibuka. Tim yang telah melunasi registrasi dan
                  dikonfirmasi panitia akan langsung tampil di etalase ini.
                </p>
              </div>
              <a
                href="#pendaftaran"
                className="px-5 py-3 bg-[#D8252B] hover:bg-[#B91C1C] text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Daftarkan Tim Anda
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {displayedTeams.map((team) => (
                <div
                  key={team.id}
                  className="bg-gradient-to-b from-[#1B1214] to-[#121216] border border-white/10 rounded-xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between text-xs text-zinc-400">
                    <span>{team.edition}</span>
                    <span>{team.category}</span>
                  </div>
                  <div className="py-2">
                    <p className="font-display text-4xl font-extrabold uppercase text-[#EF4444] leading-none">
                      {team.shortCode}
                    </p>
                    <p className="font-display text-xl font-bold uppercase text-white mt-1.5 truncate">
                      {team.teamName}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs">
                    <span className="font-script text-base text-amber-400">Confirm to join</span>
                    <span className="inline-flex items-center gap-1 text-zinc-400 tabular-nums">
                      <Users className="w-3.5 h-3.5" />
                      <span>{team.playerCount}</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Instagram Highlights Archive Switcher */}
        <div className="bg-[#141419] border border-white/10 rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-white/10">
            <div>
              <p className="text-xs text-zinc-400">Sorotan Arsip Komunitas</p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold uppercase text-white mt-0.5">
                Perjalanan Turnamen B2
              </h3>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 bg-[#0B0B0E] p-1 rounded-lg border border-white/10">
              {COMMUNITY_EDITIONS.map((edition) => (
                <button
                  key={edition.id}
                  type="button"
                  onClick={() => setSelectedEdition(edition.id)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedEdition === edition.id
                      ? 'bg-[#D8252B] text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {edition.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2 text-xs text-zinc-400">
                <span>{activeEdition.date}</span>
                <span aria-hidden="true">·</span>
                <span>{activeEdition.venue}</span>
              </div>
              <h4 className="font-display text-3xl font-bold uppercase text-white">
                {activeEdition.title}
              </h4>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                {activeEdition.summary}
              </p>
              <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                {activeEdition.highlights.map((item) => (
                  <li
                    key={item}
                    className="bg-[#0B0B0E] border border-white/10 rounded-lg px-3.5 py-2.5 text-xs font-medium text-zinc-200"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-video rounded-xl overflow-hidden border border-white/10 bg-[#1B1B22]">
                {!venueImgFailed && (
                  <img
                    src={B2_ASSETS.venueArena}
                    alt="Arena Accola Sport Center"
                    referrerPolicy="no-referrer"
                    onError={() => setVenueImgFailed(true)}
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-xs text-white">
                  <span className="font-semibold">{activeEdition.venue}</span>
                  <span className="text-zinc-300">{activeEdition.label}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Hall of Fame Vol.III */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <p className="font-script text-2xl text-amber-400">Well earned and well deserved</p>
              <h3 className="font-display text-3xl sm:text-4xl font-extrabold uppercase text-white">
                Hall of Fame Vol.III
              </h3>
            </div>
            <p className="text-xs text-zinc-400">Arsip Resmi · 12 November 2026</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {VOL3_AWARDS.map((award) => (
              <div
                key={award.title}
                className="relative overflow-hidden rounded-xl bg-gradient-to-b from-[#C81E24] to-[#7F1115] border border-white/15 p-6 flex flex-col justify-between min-h-[210px]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-script text-lg text-amber-300">{award.scriptTitle}</span>
                  <Trophy className="w-4 h-4 text-amber-300 shrink-0" />
                </div>
                <div className="my-3">
                  <p className="font-display text-sm font-bold uppercase tracking-widest text-white/85">
                    {award.title}
                  </p>
                  <p className="font-display text-3xl font-extrabold uppercase tracking-tight text-white mt-1">
                    {award.winner}
                  </p>
                  <p className="text-xs font-semibold text-amber-200 mt-1">{award.team}</p>
                </div>
                <p className="text-xs text-white/85 pt-3 border-t border-white/20">{award.detail}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Regulasi Komunitas: Boleh & Ga Boleh */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#141419] border border-white/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-2xl font-bold uppercase text-white">
                Yang Boleh di B2 Minisoccer
              </h4>
              <Check className="w-5 h-5 text-emerald-400 shrink-0" />
            </div>
            <ul className="space-y-3">
              {COMMUNITY_RULES.boleh.map((rule) => (
                <li key={rule} className="flex items-start gap-3 text-sm text-zinc-300">
                  <Check className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-[#141419] border border-white/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-2xl font-bold uppercase text-white">
                Yang Ga Boleh di Lapangan
              </h4>
              <ShieldAlert className="w-5 h-5 text-[#EF4444] shrink-0" />
            </div>
            <ul className="space-y-3">
              {COMMUNITY_RULES.tidakBoleh.map((rule) => (
                <li key={rule} className="flex items-start gap-3 text-sm text-zinc-300">
                  <ShieldAlert className="w-4 h-4 text-[#EF4444] mt-0.5 shrink-0" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
