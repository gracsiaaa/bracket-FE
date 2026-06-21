import {
  useEffect,
  useState,
} from 'react';
import {
  Link,
  useParams,
} from 'react-router-dom';

import api, {
  getApiError,
} from './api/client';
import BracketBoard from './components/BracketBoard';
import ShareButton from './components/ShareButton';

function getStatusClasses(status) {
  switch (status) {
    case 'completed':
      return 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300';

    case 'ongoing':
      return 'border-orange-500/30 bg-orange-500/10 text-orange-300';

    default:
      return 'border-blue-500/30 bg-blue-500/10 text-blue-300';
  }
}

function getStatusLabel(status) {
  switch (status) {
    case 'completed':
      return 'Selesai';

    case 'ongoing':
      return 'Berlangsung';

    case 'registration':
      return 'Registrasi';

    default:
      return status || 'Tidak diketahui';
  }
}

export default function TournamentDetail() {
  const { id } = useParams();

  const [tournament, setTournament] =
    useState(null);
  const [loading, setLoading] =
    useState(true);
  const [refreshing, setRefreshing] =
    useState(false);
  const [error, setError] =
    useState('');
  const [lastUpdated, setLastUpdated] =
    useState(null);

  useEffect(() => {
    let isActive = true;

    api
      .get(`/tournaments/${id}`)
      .then((response) => {
        if (!isActive) {
          return;
        }

        setTournament(
          response.data.data,
        );

        setLastUpdated(new Date());
      })
      .catch((requestError) => {
        if (!isActive) {
          return;
        }

        setError(
          getApiError(
            requestError,
            'Gagal mengambil data turnamen.',
          ),
        );
      })
      .finally(() => {
        if (isActive) {
          setLoading(false);
        }
      });

    const intervalId =
      window.setInterval(() => {
        if (
          document.visibilityState !==
          'visible'
        ) {
          return;
        }

        setRefreshing(true);

        api
          .get(`/tournaments/${id}`)
          .then((response) => {
            if (!isActive) {
              return;
            }

            setTournament(
              response.data.data,
            );

            setLastUpdated(new Date());
          })
          .catch((requestError) => {
            console.error(
              'Live bracket refresh gagal:',
              requestError,
            );
          })
          .finally(() => {
            if (isActive) {
              setRefreshing(false);
            }
          });
      }, 10000);

    return () => {
      isActive = false;
      window.clearInterval(intervalId);
    };
  }, [id]);

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-950 text-slate-400">
        <div className="grid place-items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-800 border-t-blue-500" />

          <p>
            Memuat data turnamen...
          </p>
        </div>
      </main>
    );
  }

  if (!tournament) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-950 p-6">
        <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
          <span className="text-6xl font-black text-blue-500">
            404
          </span>

          <h1 className="mt-5 text-2xl font-black text-slate-50">
            Turnamen tidak ditemukan
          </h1>

          <p className="mt-3 leading-7 text-slate-400">
            {error ||
              'Data turnamen tidak tersedia.'}
          </p>

          <Link
            to="/"
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-5 font-bold text-white transition hover:bg-blue-500"
          >
            Kembali ke Hub
          </Link>
        </section>
      </main>
    );
  }

  const teamCount =
    tournament.teams_count ??
    tournament.teams?.length ??
    0;

  const matchCount =
    tournament.matches_count ??
    tournament.matches?.length ??
    0;

  const completedMatches =
    tournament.matches?.filter(
      (match) =>
        match.winner_id !== null,
    ).length ?? 0;

  const shareUrl =
    window.location.href;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/90 px-5 py-7 backdrop-blur-xl md:px-10">
        <div className="mx-auto w-full max-w-[1600px]">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <Link
              to="/"
              className="text-sm font-bold text-slate-400 transition hover:text-blue-400"
            >
              ← Kembali ke Daftar Turnamen
            </Link>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs text-slate-500">
                {refreshing
                  ? 'Memperbarui data...'
                  : lastUpdated
                    ? `Diperbarui ${lastUpdated.toLocaleTimeString(
                      'id-ID',
                      {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      },
                    )}`
                    : 'Menunggu pembaruan'}
              </span>

              <ShareButton
                url={shareUrl}
                title={`${tournament.name} — Live Bracket`}
              />
            </div>
          </div>

          <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-slate-800 bg-slate-900/90 p-7 shadow-2xl shadow-black/20 md:flex-row md:items-center">
            <div>
              <div className="mb-3 flex flex-wrap items-center gap-3">
                <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-400">
                  Public Live Bracket
                </p>

                <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-emerald-300">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
                  Live
                </span>
              </div>

              <h1 className="mb-3 text-3xl font-black text-slate-50 md:text-4xl">
                {tournament.name}
              </h1>

              <p className="font-medium text-slate-400">
                Game:{' '}
                <strong className="text-slate-200">
                  {tournament.game}
                </strong>

                {' • '}

                Slot:{' '}
                <strong className="text-slate-200">
                  {tournament.max_teams} Tim
                </strong>
              </p>
            </div>

            <span
              className={`rounded-full border px-5 py-2 text-xs font-black uppercase tracking-wider ${getStatusClasses(
                tournament.status,
              )}`}
            >
              {getStatusLabel(
                tournament.status,
              )}
            </span>
          </div>
        </div>
      </header>

      <section className="mx-auto w-full max-w-[1600px] px-5 py-8 md:px-10 md:py-10">
        <div className="mb-8 grid gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
              Tim Terdaftar
            </span>

            <strong className="mt-2 block text-2xl text-slate-100">
              {teamCount}
            </strong>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
              Total Match
            </span>

            <strong className="mt-2 block text-2xl text-slate-100">
              {matchCount}
            </strong>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
              Match Selesai
            </span>

            <strong className="mt-2 block text-2xl text-emerald-400">
              {completedMatches}
            </strong>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
              Kapasitas
            </span>

            <strong className="mt-2 block text-2xl text-blue-400">
              {tournament.max_teams}
            </strong>
          </div>
        </div>

        <section className="rounded-3xl border border-slate-800 bg-slate-900/60 p-4 shadow-2xl shadow-black/20 md:p-7">
          <div className="mb-6">
            <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-400">
              Tournament Tree
            </p>

            <h2 className="mt-2 text-2xl font-black text-slate-50">
              Live Bracket
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Skor diperbarui otomatis setiap
              10 detik selama halaman aktif.
            </p>
          </div>

          <BracketBoard
            tournament={tournament}
          />
        </section>
      </section>
    </main>
  );
}