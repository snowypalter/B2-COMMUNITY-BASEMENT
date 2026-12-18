import { Calendar, CloudUpload, Edit3, MapPin, Plus, Save, X } from 'lucide-react';
import { useState } from 'react';
import type { GroupName, MatchFixture, MatchGroup, MatchStatus, TeamStanding } from '../types';

interface ScheduleAndStandingsProps {
  teams: TeamStanding[];
  matches: MatchFixture[];
  isAdmin: boolean;
  hasCloudData: boolean;
  onSyncSeedToCloud: () => Promise<void>;
  onUpdateMatch: (match: MatchFixture) => Promise<void>;
  onAddMatch: (match: Omit<MatchFixture, 'id'>) => Promise<void>;
  onUpdateTeam: (team: TeamStanding) => Promise<void>;
}

export function ScheduleAndStandings({
  teams,
  matches,
  isAdmin,
  hasCloudData,
  onSyncSeedToCloud,
  onUpdateMatch,
  onAddMatch,
  onUpdateTeam,
}: ScheduleAndStandingsProps) {
  const [matchFilter, setMatchFilter] = useState<'ALL' | MatchGroup>('ALL');
  const [groupFilter, setGroupFilter] = useState<'ALL' | GroupName>('ALL');
  const [editingMatchId, setEditingMatchId] = useState<string | null>(null);
  const [matchDraft, setMatchDraft] = useState<{
    homeScore: number;
    awayScore: number;
    status: MatchStatus;
  }>({ homeScore: 0, awayScore: 0, status: 'Terjadwal' });

  const [showAddMatch, setShowAddMatch] = useState(false);
  const [newMatch, setNewMatch] = useState<Omit<MatchFixture, 'id'>>({
    group: 'A',
    roundLabel: 'Matchday 2 · Vol.IV',
    homeTeamCode: 'S1',
    homeTeamName: 'Perawat B',
    awayTeamCode: 'D3',
    awayTeamName: 'Farmasi A',
    homeScore: 0,
    awayScore: 0,
    kickoffTime: '19:00 WIB',
    matchDate: 'Sabtu, 23 Jan 2027',
    pitch: 'Accola Sport Center A',
    status: 'Terjadwal',
  });

  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [teamDraft, setTeamDraft] = useState<{
    played: number;
    goalDifference: number;
    points: number;
  }>({ played: 0, goalDifference: 0, points: 0 });
  const [busyAction, setBusyAction] = useState(false);

  const filteredMatches =
    matchFilter === 'ALL' ? matches : matches.filter((m) => m.group === matchFilter);

  const groupsToShow: GroupName[] = groupFilter === 'ALL' ? ['A', 'B'] : [groupFilter];

  const getSortedGroupTeams = (group: GroupName) =>
    teams
      .filter((t) => t.group === group)
      .slice()
      .sort((a, b) => {
        if (b.points !== a.points) return b.points - a.points;
        if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
        return a.rankOrder - b.rankOrder;
      });

  const handleSaveMatch = async (match: MatchFixture) => {
    setBusyAction(true);
    try {
      await onUpdateMatch({
        ...match,
        homeScore: matchDraft.homeScore,
        awayScore: matchDraft.awayScore,
        status: matchDraft.status,
      });
      setEditingMatchId(null);
    } finally {
      setBusyAction(false);
    }
  };

  const handleCreateMatch = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusyAction(true);
    try {
      await onAddMatch(newMatch);
      setShowAddMatch(false);
    } finally {
      setBusyAction(false);
    }
  };

  const handleSaveTeam = async (team: TeamStanding) => {
    setBusyAction(true);
    try {
      await onUpdateTeam({
        ...team,
        played: teamDraft.played,
        goalDifference: teamDraft.goalDifference,
        points: teamDraft.points,
      });
      setEditingTeamId(null);
    } finally {
      setBusyAction(false);
    }
  };

  return (
    <div className="divide-y divide-white/10">
      {/* JADWAL TANDING */}
      <section id="jadwal" className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div>
              <p className="font-script text-2xl text-amber-400">Starting Line Up &amp; Fixtures</p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white">
                Jadwal Tanding
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                Seluruh pertandingan digelar di Accola Sport Center · Waktu Indonesia Barat (WIB)
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap items-center gap-1 bg-[#141419] p-1 rounded-lg border border-white/10">
                {(['ALL', 'A', 'B', 'Semifinal', 'Final'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setMatchFilter(tab)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      matchFilter === tab
                        ? 'bg-[#D8252B] text-white'
                        : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {tab === 'ALL' ? 'Semua' : tab === 'A' || tab === 'B' ? `Grup ${tab}` : tab}
                  </button>
                ))}
              </div>

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setShowAddMatch((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white text-zinc-900 hover:bg-zinc-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Jadwal</span>
                </button>
              )}
            </div>
          </div>

          {isAdmin && !hasCloudData && (
            <div className="bg-[#181214] border border-[#D8252B]/40 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-sm text-zinc-200">
                Mode Admin aktif. Sinkronkan data jadwal dan klasemen awal ke Cloud Firestore agar
                perubahan langsung tersimpan untuk seluruh anggota.
              </p>
              <button
                type="button"
                disabled={busyAction}
                onClick={onSyncSeedToCloud}
                className="inline-flex items-center gap-2 px-4 py-2 bg-[#D8252B] hover:bg-[#B91C1C] text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CloudUpload className="w-4 h-4" />
                <span>Sinkronkan ke Database</span>
              </button>
            </div>
          )}

          {isAdmin && showAddMatch && (
            <form
              onSubmit={handleCreateMatch}
              className="bg-[#141419] border border-white/15 rounded-xl p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Grup / Fase</label>
                <select
                  value={newMatch.group}
                  onChange={(e) =>
                    setNewMatch((p) => ({ ...p, group: e.target.value as MatchGroup }))
                  }
                  className="w-full bg-[#0B0B0E] border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
                >
                  <option value="A">Grup A</option>
                  <option value="B">Grup B</option>
                  <option value="Semifinal">Semifinal</option>
                  <option value="Final">Final</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Keterangan Babak</label>
                <input
                  type="text"
                  required
                  value={newMatch.roundLabel}
                  onChange={(e) => setNewMatch((p) => ({ ...p, roundLabel: e.target.value }))}
                  className="w-full bg-[#0B0B0E] border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Tim Kandang</label>
                <input
                  type="text"
                  required
                  value={newMatch.homeTeamName}
                  onChange={(e) => setNewMatch((p) => ({ ...p, homeTeamName: e.target.value }))}
                  className="w-full bg-[#0B0B0E] border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Tim Tandang</label>
                <input
                  type="text"
                  required
                  value={newMatch.awayTeamName}
                  onChange={(e) => setNewMatch((p) => ({ ...p, awayTeamName: e.target.value }))}
                  className="w-full bg-[#0B0B0E] border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Tanggal</label>
                <input
                  type="text"
                  required
                  value={newMatch.matchDate}
                  onChange={(e) => setNewMatch((p) => ({ ...p, matchDate: e.target.value }))}
                  className="w-full bg-[#0B0B0E] border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Jam Kickoff</label>
                <input
                  type="text"
                  required
                  value={newMatch.kickoffTime}
                  onChange={(e) => setNewMatch((p) => ({ ...p, kickoffTime: e.target.value }))}
                  className="w-full bg-[#0B0B0E] border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs text-zinc-400 mb-1">Lapangan</label>
                <input
                  type="text"
                  required
                  value={newMatch.pitch}
                  onChange={(e) => setNewMatch((p) => ({ ...p, pitch: e.target.value }))}
                  className="w-full bg-[#0B0B0E] border border-white/15 rounded-lg px-3 py-2 text-sm text-white"
                />
              </div>
              <div className="flex items-end gap-2">
                <button
                  type="submit"
                  disabled={busyAction}
                  className="flex-1 py-2 px-4 bg-[#D8252B] hover:bg-[#B91C1C] text-white text-sm font-semibold rounded-lg cursor-pointer"
                >
                  Simpan Jadwal
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddMatch(false)}
                  className="p-2 text-zinc-400 hover:text-white border border-white/15 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {filteredMatches.length === 0 ? (
            <div className="bg-[#141419] border border-white/10 rounded-2xl px-6 py-12 text-center space-y-4">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#D8252B]/15 border border-[#D8252B]/30 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-[#EF4444]" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <p className="font-script text-xl text-amber-400">Coming Soon</p>
                <h3 className="font-display text-2xl font-bold uppercase text-white">
                  Jadwal Terbaru Belum Dirilis
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Jadwal tanding resmi akan diumumkan di sini setelah seluruh tim menyelesaikan
                  pendaftaran dan pembagian grup.
                </p>
              </div>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <a
                  href="#pendaftaran"
                  className="inline-flex items-center justify-center px-5 py-2.5 bg-[#D8252B] hover:bg-[#B91C1C] text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  Daftar Tim Sekarang
                </a>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setShowAddMatch(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white text-zinc-900 hover:bg-zinc-200 text-xs font-bold uppercase tracking-wider rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Input Jadwal Baru</span>
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredMatches.map((match) => {
                const isEditing = editingMatchId === match.id;
                return (
                  <div
                    key={match.id}
                    className="bg-[#141419] border border-white/10 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-white/20 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-3 text-xs text-zinc-400">
                      <div className="flex items-center gap-2 truncate">
                        <span className="font-semibold text-zinc-200">{match.roundLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {match.group === 'A' || match.group === 'B'
                            ? `Grup ${match.group}`
                            : match.group}
                        </span>
                      </div>
                      <span
                        className={`font-semibold whitespace-nowrap shrink-0 ${
                          match.status === 'Selesai'
                            ? 'text-emerald-400'
                            : match.status === 'Berlangsung'
                              ? 'text-amber-400'
                              : 'text-zinc-300'
                        }`}
                      >
                        {match.status}
                      </span>
                    </div>

                    {/* Teams & Scoreboard */}
                    <div className="grid grid-cols-11 items-center gap-2 py-2">
                      <div className="col-span-4 text-right">
                        <p className="font-mono text-xs text-[#EF4444] font-bold">
                          {match.homeTeamCode}
                        </p>
                        <p className="font-display text-xl font-bold uppercase text-white truncate">
                          {match.homeTeamName}
                        </p>
                      </div>

                      <div className="col-span-3 flex items-center justify-center">
                        {isEditing ? (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min={0}
                              max={99}
                              value={matchDraft.homeScore}
                              onChange={(e) =>
                                setMatchDraft((d) => ({ ...d, homeScore: Number(e.target.value) }))
                              }
                              className="w-10 bg-[#0B0B0E] border border-white/20 rounded text-center py-1 font-mono text-sm text-white"
                            />
                            <span className="text-zinc-500">:</span>
                            <input
                              type="number"
                              min={0}
                              max={99}
                              value={matchDraft.awayScore}
                              onChange={(e) =>
                                setMatchDraft((d) => ({ ...d, awayScore: Number(e.target.value) }))
                              }
                              className="w-10 bg-[#0B0B0E] border border-white/20 rounded text-center py-1 font-mono text-sm text-white"
                            />
                          </div>
                        ) : (
                          <div className="px-3.5 py-1.5 bg-[#0B0B0E] border border-white/10 rounded-lg font-mono text-lg font-bold text-white tabular-nums">
                            {match.status === 'Terjadwal'
                              ? 'VS'
                              : `${match.homeScore} - ${match.awayScore}`}
                          </div>
                        )}
                      </div>

                      <div className="col-span-4 text-left">
                        <p className="font-mono text-xs text-[#EF4444] font-bold">
                          {match.awayTeamCode}
                        </p>
                        <p className="font-display text-xl font-bold uppercase text-white truncate">
                          {match.awayTeamName}
                        </p>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-400">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                          <span>
                            {match.matchDate} · {match.kickoffTime}
                          </span>
                        </span>
                        <span className="hidden sm:inline-flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                          <span>{match.pitch}</span>
                        </span>
                      </div>

                      {isAdmin && hasCloudData && (
                        <div className="flex items-center gap-2">
                          {isEditing ? (
                            <>
                              <select
                                value={matchDraft.status}
                                onChange={(e) =>
                                  setMatchDraft((d) => ({
                                    ...d,
                                    status: e.target.value as MatchStatus,
                                  }))
                                }
                                className="bg-[#0B0B0E] border border-white/20 rounded px-2 py-1 text-xs text-white"
                              >
                                <option value="Terjadwal">Terjadwal</option>
                                <option value="Berlangsung">Berlangsung</option>
                                <option value="Selesai">Selesai</option>
                              </select>
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => handleSaveMatch(match)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#D8252B] text-white rounded text-xs font-semibold cursor-pointer"
                              >
                                <Save className="w-3 h-3" />
                                <span>Simpan</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingMatchId(null)}
                                className="p-1 text-zinc-400 hover:text-white cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMatchId(match.id);
                                setMatchDraft({
                                  homeScore: match.homeScore,
                                  awayScore: match.awayScore,
                                  status: match.status,
                                });
                              }}
                              className="inline-flex items-center gap-1 text-zinc-300 hover:text-white cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              <span>Ubah Skor</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* KLASEMEN */}
      <section id="klasemen" className="py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="font-script text-2xl text-amber-400">Final Standings Result · Vol.III</p>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold uppercase tracking-tight text-white">
                Klasemen Akhir Vol.III
              </h2>
              <p className="text-sm text-zinc-400 mt-1">
                Arsip hasil akhir fase grup edisi 12 Nov 2026 · Klasemen Vol.IV diperbarui setelah kickoff
              </p>
            </div>

            <div className="flex items-center gap-1 bg-[#141419] p-1 rounded-lg border border-white/10 self-start sm:self-auto">
              {(['ALL', 'A', 'B'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setGroupFilter(tab)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    groupFilter === tab
                      ? 'bg-[#D8252B] text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {tab === 'ALL' ? 'Semua Grup' : `Grup ${tab}`}
                </button>
              ))}
            </div>
          </div>

          <div
            className={`grid grid-cols-1 ${
              groupsToShow.length === 2 ? 'lg:grid-cols-2' : ''
            } gap-6`}
          >
            {groupsToShow.map((group) => {
              const groupTeams = getSortedGroupTeams(group);
              return (
                <div
                  key={group}
                  className="bg-[#141419] border border-white/10 rounded-2xl overflow-hidden"
                >
                  <div className="bg-gradient-to-r from-[#B91C1C] to-[#7F1115] px-6 py-4 flex items-center justify-between">
                    <div className="flex items-baseline gap-2">
                      <span className="font-script text-xl text-amber-300">Group</span>
                      <span className="font-display text-2xl font-extrabold uppercase text-white">
                        {group}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-white/85">
                      Top 2 Lolos Semifinal
                    </span>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-white/10 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                          <th className="py-3 pl-5 pr-2 w-10">#</th>
                          <th className="py-3 px-2">Tim</th>
                          <th className="py-3 px-2 text-center">MP</th>
                          <th className="py-3 px-2 text-center">W</th>
                          <th className="py-3 px-2 text-center">D</th>
                          <th className="py-3 px-2 text-center">L</th>
                          <th className="py-3 px-2 text-center">GD</th>
                          <th className="py-3 pl-2 pr-5 text-right">PTS</th>
                          {isAdmin && hasCloudData && <th className="py-3 pr-4 text-right">Aksi</th>}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5 text-sm">
                        {groupTeams.map((team, idx) => {
                          const isEditingTeam = editingTeamId === team.id;
                          const isQualified = idx < 2;
                          return (
                            <tr
                              key={team.id}
                              className="hover:bg-white/[0.03] transition-colors"
                            >
                              <td className="py-3.5 pl-5 pr-2 font-mono font-bold tabular-nums">
                                <span
                                  className={isQualified ? 'text-amber-400' : 'text-zinc-500'}
                                >
                                  {idx + 1}
                                </span>
                              </td>
                              <td className="py-3.5 px-2">
                                <div className="flex items-center gap-2.5">
                                  <span className="w-8 h-8 rounded-md bg-[#D8252B]/20 border border-[#D8252B]/40 flex items-center justify-center font-display text-sm font-bold text-white shrink-0">
                                    {team.shortCode}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="font-display text-lg font-bold uppercase text-white leading-tight truncate">
                                      {team.name}
                                    </p>
                                    <p className="text-[11px] text-zinc-400">{team.category}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="py-3.5 px-2 text-center font-mono text-zinc-300 tabular-nums">
                                {isEditingTeam ? (
                                  <input
                                    type="number"
                                    min={0}
                                    max={50}
                                    value={teamDraft.played}
                                    onChange={(e) =>
                                      setTeamDraft((d) => ({
                                        ...d,
                                        played: Number(e.target.value),
                                      }))
                                    }
                                    className="w-11 bg-[#0B0B0E] border border-white/20 rounded text-center py-0.5 text-xs text-white"
                                  />
                                ) : (
                                  team.played
                                )}
                              </td>
                              <td className="py-3.5 px-2 text-center font-mono text-zinc-400 tabular-nums">
                                {team.won}
                              </td>
                              <td className="py-3.5 px-2 text-center font-mono text-zinc-400 tabular-nums">
                                {team.drawn}
                              </td>
                              <td className="py-3.5 px-2 text-center font-mono text-zinc-400 tabular-nums">
                                {team.lost}
                              </td>
                              <td className="py-3.5 px-2 text-center font-mono text-zinc-300 tabular-nums">
                                {isEditingTeam ? (
                                  <input
                                    type="number"
                                    min={-100}
                                    max={100}
                                    value={teamDraft.goalDifference}
                                    onChange={(e) =>
                                      setTeamDraft((d) => ({
                                        ...d,
                                        goalDifference: Number(e.target.value),
                                      }))
                                    }
                                    className="w-12 bg-[#0B0B0E] border border-white/20 rounded text-center py-0.5 text-xs text-white"
                                  />
                                ) : team.goalDifference > 0 ? (
                                  `+${team.goalDifference}`
                                ) : (
                                  team.goalDifference
                                )}
                              </td>
                              <td className="py-3.5 pl-2 pr-5 text-right font-mono font-bold text-white tabular-nums">
                                {isEditingTeam ? (
                                  <input
                                    type="number"
                                    min={0}
                                    max={200}
                                    value={teamDraft.points}
                                    onChange={(e) =>
                                      setTeamDraft((d) => ({
                                        ...d,
                                        points: Number(e.target.value),
                                      }))
                                    }
                                    className="w-12 bg-[#0B0B0E] border border-white/20 rounded text-center py-0.5 text-xs text-white"
                                  />
                                ) : (
                                  team.points
                                )}
                              </td>
                              {isAdmin && hasCloudData && (
                                <td className="py-3.5 pr-4 text-right">
                                  {isEditingTeam ? (
                                    <div className="inline-flex items-center gap-1">
                                      <button
                                        type="button"
                                        disabled={busyAction}
                                        onClick={() => handleSaveTeam(team)}
                                        className="p-1.5 bg-[#D8252B] text-white rounded cursor-pointer"
                                        aria-label="Simpan klasemen"
                                      >
                                        <Save className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setEditingTeamId(null)}
                                        className="p-1.5 text-zinc-400 hover:text-white cursor-pointer"
                                        aria-label="Batal"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingTeamId(team.id);
                                        setTeamDraft({
                                          played: team.played,
                                          goalDifference: team.goalDifference,
                                          points: team.points,
                                        });
                                      }}
                                      className="p-1.5 text-zinc-400 hover:text-white cursor-pointer"
                                      aria-label={`Edit ${team.name}`}
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
