import type {
  AwardWinner,
  CommunityEdition,
  ConfirmedTeam,
  MatchFixture,
  TeamStanding,
} from '../types';

export const B2_ASSETS = {
  logo: '/b2-logo.png',
  heroPitch: '/src/assets/images/hero_minisoccer_pitch_1797565704020.jpg',
  matchdayAction: '/src/assets/images/community_matchday_action_1797565704171.jpg',
  venueArena: '/src/assets/images/venue_accola_arena_1797565705519.jpg',
};

export const B2_CONTACT = {
  instagramHandle: '@basement2society',
  instagramUrl: 'https://www.instagram.com/basement2society/',
  email: 'basement2society@gmail.com',
  venueName: 'Accola Sport Center',
  venueMapUrl: 'https://www.google.com/maps/search/?api=1&query=Accola+Sport+Center',
};

export const OFFICIAL_PARTNERS = [
  {
    name: 'Accola Sport Center',
    role: 'Official Venue Partner',
    detail: 'Lapangan rumput sintetis standar liga dengan penerangan malam & area tribun komunitas.',
    actionLabel: 'Buka di Google Maps',
    actionUrl: 'https://www.google.com/maps/search/?api=1&query=Accola+Sport+Center',
  },
  {
    name: 'Apotek Sinar Usada (WB)',
    role: 'Main Sponsor',
    detail: 'Sponsor utama penyelenggaraan Fun Minisoccer Bahkan Vol.III & dukungan medis lapangan.',
    actionLabel: 'Sponsor Resmi B2',
    actionUrl: '',
  },
  {
    name: 'Seger Waras Society',
    role: 'Entertainment & Live DJ Partner',
    detail: 'Pengisi acara spesial Live DJ Set yang meramaikan malam puncak turnamen B2.',
    actionLabel: 'Special Guest Vol.III',
    actionUrl: '',
  },
];

export const VOL3_CONFIRMED_TEAMS: ConfirmedTeam[] = [
  { id: 'v3_ak', teamName: 'Asal Kumpul FC', shortCode: 'FC', category: 'Alumni', edition: 'Vol.III', playerCount: 12 },
  { id: 'v3_pb', teamName: 'Perawat B', shortCode: 'S1', category: 'S1', edition: 'Vol.III', playerCount: 11 },
  { id: 'v3_ka', teamName: 'Kesmas A', shortCode: 'S1', category: 'S1', edition: 'Vol.III', playerCount: 10 },
  { id: 'v3_fa', teamName: 'Farmasi A', shortCode: 'D3', category: 'D3', edition: 'Vol.III', playerCount: 10 },
  { id: 'v3_fb', teamName: 'Farmasi B', shortCode: 'D3', category: 'D3', edition: 'Vol.III', playerCount: 10 },
  { id: 'v3_pa', teamName: 'Perawat A', shortCode: 'S1', category: 'S1', edition: 'Vol.III', playerCount: 10 },
  { id: 'v3_kb', teamName: 'Kesmas B', shortCode: 'S1', category: 'S1', edition: 'Vol.III', playerCount: 9 },
  { id: 'v3_ns', teamName: 'Profesi Ners', shortCode: 'NS', category: 'Profesi', edition: 'Vol.III', playerCount: 10 },
];

export const INITIAL_TEAMS: TeamStanding[] = [
  // Group A (Final Standings Vol.III)
  {
    id: 'team_perawat_b',
    name: 'Perawat B',
    shortCode: 'S1',
    category: 'S1',
    group: 'A',
    played: 3,
    won: 3,
    drawn: 0,
    lost: 0,
    goalsFor: 7,
    goalsAgainst: 3,
    goalDifference: 4,
    points: 9,
    rankOrder: 1,
  },
  {
    id: 'team_kesmas_a',
    name: 'Kesmas A',
    shortCode: 'S1',
    category: 'S1',
    group: 'A',
    played: 3,
    won: 1,
    drawn: 1,
    lost: 1,
    goalsFor: 5,
    goalsAgainst: 3,
    goalDifference: 2,
    points: 4,
    rankOrder: 2,
  },
  {
    id: 'team_farmasi_a',
    name: 'Farmasi A',
    shortCode: 'D3',
    category: 'D3',
    group: 'A',
    played: 3,
    won: 1,
    drawn: 1,
    lost: 1,
    goalsFor: 4,
    goalsAgainst: 4,
    goalDifference: 0,
    points: 4,
    rankOrder: 3,
  },
  {
    id: 'team_ners',
    name: 'Ners',
    shortCode: 'NS',
    category: 'Profesi',
    group: 'A',
    played: 3,
    won: 0,
    drawn: 0,
    lost: 3,
    goalsFor: 1,
    goalsAgainst: 7,
    goalDifference: -6,
    points: 0,
    rankOrder: 4,
  },
  // Group B (Final Standings Vol.III)
  {
    id: 'team_asal_kumpul',
    name: 'Asal Kumpul FC',
    shortCode: 'FC',
    category: 'Alumni',
    group: 'B',
    played: 3,
    won: 1,
    drawn: 2,
    lost: 0,
    goalsFor: 6,
    goalsAgainst: 3,
    goalDifference: 3,
    points: 5,
    rankOrder: 1,
  },
  {
    id: 'team_farmasi_b',
    name: 'Farmasi B',
    shortCode: 'D3',
    category: 'D3',
    group: 'B',
    played: 3,
    won: 1,
    drawn: 2,
    lost: 0,
    goalsFor: 4,
    goalsAgainst: 3,
    goalDifference: 1,
    points: 5,
    rankOrder: 2,
  },
  {
    id: 'team_perawat_a',
    name: 'Perawat A',
    shortCode: 'S1',
    category: 'S1',
    group: 'B',
    played: 3,
    won: 1,
    drawn: 2,
    lost: 0,
    goalsFor: 3,
    goalsAgainst: 2,
    goalDifference: 1,
    points: 5,
    rankOrder: 3,
  },
  {
    id: 'team_kesmas_b',
    name: 'Kesmas B',
    shortCode: 'S1',
    category: 'S1',
    group: 'B',
    played: 3,
    won: 0,
    drawn: 0,
    lost: 3,
    goalsFor: 1,
    goalsAgainst: 6,
    goalDifference: -5,
    points: 0,
    rankOrder: 4,
  },
];

export const INITIAL_MATCHES: MatchFixture[] = [];

export const VOL3_AWARDS: AwardWinner[] = [
  {
    title: 'CHAMPION',
    scriptTitle: 'Congrats to Our',
    winner: 'ASAL KUMPUL FC',
    team: 'Alumni Squad',
    detail: 'Juara Fun Minisoccer Bahkan Vol.III',
  },
  {
    title: 'TOP SCORER',
    scriptTitle: 'Award Title',
    winner: 'IDUY',
    team: 'Asal Kumpul FC / Alumni',
    detail: '4 Gol (termasuk Hat-trick & Final Equalizer)',
  },
  {
    title: 'BEST PLAYER',
    scriptTitle: 'Award Title',
    winner: 'FADILAH',
    team: 'S1 Perawat B',
    detail: 'Pengatur tempo & motor serangan terbaik',
  },
  {
    title: 'BEST KEEPER',
    scriptTitle: 'Award Title',
    winner: 'FAZRINO',
    team: 'Asal Kumpul FC / Alumni',
    detail: 'Penyelamatan krusial sepanjang fase gugur',
  },
];

export const COMMUNITY_EDITIONS: CommunityEdition[] = [
  {
    id: 'vol3',
    label: 'Vol.III',
    title: 'Fun Minisoccer Bahkan Vol.III',
    date: '12 November 2026',
    venue: 'Accola Sport Center',
    summary:
      'Turnamen komunitas paling meriah bersama 8 tim jurusan & alumni, Live DJ Set oleh Seger Waras Society, serta dukungan penuh Apotek Sinar Usada.',
    highlights: [
      '8 Tim Grup A & Grup B',
      'Live DJ Set: Seger Waras Society (19:00)',
      'Juara: Asal Kumpul FC (Alumni)',
    ],
  },
  {
    id: 'bsc-uin',
    label: 'BSC x UIN',
    title: 'Kolaborasi Sparring BSC x UIN',
    date: 'Agustus 2026',
    venue: 'Accola Sport Center',
    summary:
      'Sesi latih tanding lintas kampus yang mempertemukan anggota Basement 2 Society dengan skuad UIN untuk mempererat silaturahmi lapangan hijau.',
    highlights: [
      'Format Mini-League 4 Tim',
      'Fair Play & Sportsmanship First',
      'Dokumentasi Recap Moments',
    ],
  },
  {
    id: 'vol2',
    label: 'Vol.II',
    title: 'Fun Minisoccer Vol.II',
    date: 'Mei 2026',
    venue: 'Accola Sport Center',
    summary:
      'Edisi kedua yang memperkenalkan sistem Starting Line Up resmi, statistik pencetak gol, serta sesi penghargaan individu pemain terbaik.',
    highlights: [
      'Sistem Klasemen Grup Resmi',
      'Publikasi Starting Line Up',
      'Penghargaan Best Player & Keeper',
    ],
  },
  {
    id: 'vol1',
    label: 'Vol.I',
    title: 'Kickoff Perdana Vol.I',
    date: 'Januari 2026',
    venue: 'Jakarta Selatan',
    summary:
      'Langkah awal terbentuknya komunitas Basement 2 Society dari kumpul rutin anak basement menjadi turnamen minisoccer yang solid dan terstruktur.',
    highlights: [
      'Komunitas Awal Basement 2',
      'Building Bonds Through Sportsmanship',
      'Cikal Bakal Liga Internal B2',
    ],
  },
];

export const COMMUNITY_RULES = {
  boleh: [
    'Datang minimal 30 menit sebelum kickoff untuk verifikasi roster',
    'Menggunakan sepatu turf/minisoccer (non-pul besi) dan pelindung tulang kering',
    'Menjunjung tinggi sportivitas, respek wasit, dan sesama anggota B2',
    'Merayakan gol bersama suporter dan menjaga kebersihan area Accola Sport Center',
  ],
  tidakBoleh: [
    'Tackle keras berbahaya atau permainan kasar yang mencederai lawan',
    'Memainkan pemain ilegal yang tidak terdaftar dalam daftar skuad resmi',
    'Protes berlebihan atau kata-kata kasar kepada wasit dan panitia',
    'Membawa minuman keras atau merokok di dalam area lapangan rumput sintetis',
  ],
};

export const PACKAGE_OPTIONS = [
  {
    id: 'REGULAR' as const,
    name: 'Paket Reguler Tim',
    price: 350000,
    description: 'Slot turnamen resmi 1 tim (7–14 pemain), wasit berlisensi, air mineral tim, dan liputan foto recap.',
  },
  {
    id: 'JERSEY_BUNDLE' as const,
    name: 'Paket Tim + 10 Jersey B2',
    price: 750000,
    description: 'Slot turnamen penuh plus 10 set jersey custom edisi B2 Minisoccer bernomor punggung.',
  },
];

export const PAYMENT_METHODS = [
  {
    id: 'QRIS' as const,
    label: 'QRIS Instant',
    subtitle: 'GoPay, OVO, DANA, ShopeePay, BCA/Mandiri/BRI Mobile',
  },
  {
    id: 'VA_BCA' as const,
    label: 'BCA Virtual Account',
    subtitle: 'Verifikasi otomatis dalam hitungan detik',
  },
  {
    id: 'VA_MANDIRI' as const,
    label: 'Mandiri Virtual Account',
    subtitle: 'Bayar via Livin by Mandiri tanpa konfirmasi manual',
  },
  {
    id: 'VA_BRI' as const,
    label: 'BRI Virtual Account',
    subtitle: 'Pembayaran instan melalui BRImo & ATM BRI',
  },
];
