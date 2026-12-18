export type TeamCategory = 'Alumni' | 'S1' | 'D3' | 'Profesi' | 'Umum';
export type GroupName = 'A' | 'B';
export type MatchGroup = 'A' | 'B' | 'Semifinal' | 'Final';
export type MatchStatus = 'Terjadwal' | 'Berlangsung' | 'Selesai';
export type PackageType = 'REGULAR' | 'JERSEY_BUNDLE';
export type PaymentMethod = 'QRIS' | 'VA_BCA' | 'VA_MANDIRI' | 'VA_BRI';
export type PaymentStatus = 'PENDING' | 'PAID' | 'EXPIRED';

export interface TeamStanding {
  id: string;
  name: string;
  shortCode: string;
  category: TeamCategory;
  group: GroupName;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
  rankOrder: number;
}

export interface MatchFixture {
  id: string;
  group: MatchGroup;
  roundLabel: string;
  homeTeamCode: string;
  homeTeamName: string;
  awayTeamCode: string;
  awayTeamName: string;
  homeScore: number;
  awayScore: number;
  kickoffTime: string;
  matchDate: string;
  pitch: string;
  status: MatchStatus;
}

export interface RegistrationRecord {
  id?: string;
  ownerId: string;
  ownerEmail: string;
  teamName: string;
  shortCode: string;
  category: TeamCategory;
  captainName: string;
  whatsapp: string;
  playerCount: number;
  packageType: PackageType;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  invoiceCode: string;
  paymentTarget: string;
  paymentRef: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AwardWinner {
  title: string;
  scriptTitle: string;
  winner: string;
  team: string;
  detail: string;
}

export interface CommunityEdition {
  id: string;
  label: string;
  title: string;
  date: string;
  venue: string;
  summary: string;
  highlights: string[];
}

export interface ConfirmedTeam {
  id: string;
  teamName: string;
  shortCode: string;
  category: TeamCategory;
  edition: string;
  playerCount: number;
}
