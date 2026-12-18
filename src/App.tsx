import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { CommunityProfile } from './components/CommunityProfile';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { RegistrationPayment } from './components/RegistrationPayment';
import { ScheduleAndStandings } from './components/ScheduleAndStandings';
import { INITIAL_MATCHES, INITIAL_TEAMS } from './data/b2Data';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './lib/firebase';
import type { ConfirmedTeam, MatchFixture, TeamStanding } from './types';

function B2MinisoccerPortal() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [teams, setTeams] = useState<TeamStanding[]>(INITIAL_TEAMS);
  const [matches, setMatches] = useState<MatchFixture[]>(INITIAL_MATCHES);
  const [confirmedTeams, setConfirmedTeams] = useState<ConfirmedTeam[]>([]);
  const [hasCloudData, setHasCloudData] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const loadPublicTournamentData = async () => {
    try {
      const [teamsSnap, matchesSnap, confirmedSnap] = await Promise.all([
        getDocs(query(collection(db, 'teams'), limit(30))),
        getDocs(query(collection(db, 'matches'), limit(50))),
        getDocs(query(collection(db, 'confirmedTeams'), limit(30))),
      ]);

      if (!teamsSnap.empty) {
        setTeams(teamsSnap.docs.map((d) => d.data() as TeamStanding));
        setHasCloudData(true);
      }
      if (!matchesSnap.empty) {
        setMatches(matchesSnap.docs.map((d) => d.data() as MatchFixture));
        setHasCloudData(true);
      }
      if (!confirmedSnap.empty) {
        setConfirmedTeams(confirmedSnap.docs.map((d) => d.data() as ConfirmedTeam));
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'teams');
    }
  };

  useEffect(() => {
    loadPublicTournamentData();
  }, []);

  const isAdmin = Boolean(user?.email && user.email === ADMIN_EMAIL && user.emailVerified);

  const handleSignIn = async () => {
    await signInWithPopup(auth, googleProvider);
  };

  const handleSignOut = async () => {
    await signOut(auth);
  };

  const handleSyncSeedToCloud = async () => {
    if (!isAdmin) return;
    try {
      const batch = writeBatch(db);
      for (const team of INITIAL_TEAMS) {
        batch.set(doc(db, 'teams', team.id), {
          ...team,
          updatedAt: serverTimestamp(),
        });
      }
      for (const match of INITIAL_MATCHES) {
        batch.set(doc(db, 'matches', match.id), {
          ...match,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await loadPublicTournamentData();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'teams');
    }
  };

  const handleUpdateMatch = async (match: MatchFixture) => {
    if (!isAdmin) return;
    const path = `matches/${match.id}`;
    try {
      await updateDoc(doc(db, 'matches', match.id), {
        ...match,
        updatedAt: serverTimestamp(),
      });
      await loadPublicTournamentData();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handleAddMatch = async (matchInput: Omit<MatchFixture, 'id'>) => {
    if (!isAdmin) return;
    const id = `match_${Date.now()}`;
    const path = `matches/${id}`;
    try {
      await setDoc(doc(db, 'matches', id), {
        id,
        ...matchInput,
        updatedAt: serverTimestamp(),
      });
      await loadPublicTournamentData();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  const handleUpdateTeam = async (team: TeamStanding) => {
    if (!isAdmin) return;
    const path = `teams/${team.id}`;
    try {
      await updateDoc(doc(db, 'teams', team.id), {
        ...team,
        updatedAt: serverTimestamp(),
      });
      await loadPublicTournamentData();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  };

  const handlePublishConfirmedTeam = async (teamInput: Omit<ConfirmedTeam, 'id'>) => {
    if (!isAdmin) return;
    const id = `ct_${Date.now()}`;
    const path = `confirmedTeams/${id}`;
    try {
      await setDoc(doc(db, 'confirmedTeams', id), {
        id,
        ...teamInput,
        updatedAt: serverTimestamp(),
      });
      await loadPublicTournamentData();
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0B0E] text-zinc-100 flex flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <CommunityProfile confirmedTeams={confirmedTeams} />
        <ScheduleAndStandings
          teams={teams}
          matches={matches}
          isAdmin={isAdmin}
          hasCloudData={hasCloudData}
          onSyncSeedToCloud={handleSyncSeedToCloud}
          onUpdateMatch={handleUpdateMatch}
          onAddMatch={handleAddMatch}
          onUpdateTeam={handleUpdateTeam}
        />
        <RegistrationPayment
          user={user}
          authReady={authReady}
          isAdmin={isAdmin}
          confirmedTeams={confirmedTeams}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onPublishConfirmedTeam={handlePublishConfirmedTeam}
        />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <B2MinisoccerPortal />
    </ErrorBoundary>
  );
}
