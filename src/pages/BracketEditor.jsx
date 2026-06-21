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
} from '../api/client';
import BracketBoard from '../components/BracketBoard';

export default function BracketEditor() {
  const { id } = useParams();

  const [tournament, setTournament] =
    useState(null);
  const [loading, setLoading] =
    useState(true);
  const [error, setError] =
    useState('');

  useEffect(() => {
    let isActive = true;

    api
      .get(`/my/tournaments/${id}`)
      .then((response) => {
        if (!isActive) {
          return;
        }

        setTournament(
          response.data.data,
        );
      })
      .catch((requestError) => {
        if (!isActive) {
          return;
        }

        setError(
          getApiError(
            requestError,
            'Gagal membuka editor bracket.',
          ),
        );
      })
      .finally(() => {
        if (isActive) {
          setLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [id]);

  async function refreshTournament() {
    const response = await api.get(
      `/my/tournaments/${id}`,
    );

    setTournament(response.data.data);
  }

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-950 text-slate-400">
        <div className="grid place-items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-800 border-t-blue-500" />

          <p>
            Membuka editor bracket...
          </p>
        </div>
      </main>
    );
  }

  if (!tournament) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-950 p-6">
        <section className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center shadow-2xl shadow-black/20">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-red-500/30 bg-red-500/10 text-xl font-black text-red-300">
            !
          </div>

          <h1 className="mt-5 text-2xl font-black text-slate-50">
            Editor tidak dapat dibuka
          </h1>

          <p className="mt-3 leading-7 text-slate-400">
            {error ||
              'Turnamen tidak ditemukan.'}
          </p>

          <Link
            to="/dashboard"
            className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-5 font-bold text-white transition hover:bg-blue-500"
          >
            Kembali ke Dashboard
          </Link>
        </section>
      </main>
    );
  }

  const matchCount =
    tournament.matches?.length ?? 0;

  const completedMatches =
    tournament.matches?.filter(
      (match) => match.winner_id,
    ).length ?? 0;

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/90 px-5 py-7 backdrop-blur-xl md:px-10">
        <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center justify-between gap-6">
          <div>
            <Link
              to={`/dashboard/tournaments/${id}`}
              className="mb-5 inline-block text-sm font-bold text-slate-400 transition hover:text-blue-400"
            >
              ← Manage Tournament
            </Link>

            <p className="mb-2 text-xs font-black uppercase tracking-[0.18em] text-blue-400">
              Operator Bracket Editor
            </p>

            <h1 className="text-3xl font-black text-slate-50 md:text-4xl">
              {tournament.name}
            </h1>

            <p className="mt-2 text-slate-400">
              Masukkan skor dan tentukan
              pemenang setiap pertandingan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={`/tournaments/${id}`}
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 px-5 font-bold text-slate-200 transition hover:border-slate-600 hover:bg-slate-700"
            >
              Public Bracket
            </Link>

            <Link
              to="/dashboard"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-5 font-bold text-white transition hover:bg-blue-500"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto w-full max-w-[1600px] px-5 py-8 md:px-10 md:py-10">
        <div className="mb-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
              Game
            </span>

            <strong className="mt-2 block text-lg text-slate-100">
              {tournament.game}
            </strong>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
              Status
            </span>

            <strong className="mt-2 block capitalize text-lg text-blue-400">
              {tournament.status}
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
        </div>

        <section className="rounded-3xl border border-slate-800 bg-slate-900/60 p-4 shadow-2xl shadow-black/20 md:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-400">
                Tournament Tree
              </p>

              <h2 className="mt-2 text-2xl font-black text-slate-50">
                Bracket Pertandingan
              </h2>
            </div>

            <span className="rounded-full border border-slate-700 bg-slate-950 px-4 py-2 text-xs font-bold text-slate-400">
              Klik Edit Skor pada match
            </span>
          </div>

          <BracketBoard
            tournament={tournament}
            editable
            onRefresh={refreshTournament}
          />
        </section>
      </section>
    </main>
  );
}