import { useState } from 'react';

import api, {
  getApiError,
} from '../api/client';

const ROUND_UNIT = 210;
const MATCH_CARD_HEIGHT = 148;
const MATCH_CENTER =
  MATCH_CARD_HEIGHT / 2;

export default function BracketBoard({
  tournament,
  editable = false,
  onRefresh,
}) {
  const [editingMatchId, setEditingMatchId] =
    useState(null);

  const [score1, setScore1] =
    useState('');

  const [score2, setScore2] =
    useState('');

  const [winnerId, setWinnerId] =
    useState('');

  const [saving, setSaving] =
    useState(false);

  const [error, setError] =
    useState('');

  const [successMessage, setSuccessMessage] =
    useState('');

  const matches =
    tournament.matches ?? [];

  const matchesByRound = {};

  matches.forEach((match) => {
    if (!matchesByRound[match.round]) {
      matchesByRound[match.round] = [];
    }

    matchesByRound[match.round].push(
      match,
    );
  });

  const rounds = Object.keys(
    matchesByRound,
  ).sort(
    (firstRound, secondRound) =>
      Number(firstRound) -
      Number(secondRound),
  );

  rounds.forEach((roundNumber) => {
    matchesByRound[roundNumber].sort(
      (firstMatch, secondMatch) =>
        Number(firstMatch.id) -
        Number(secondMatch.id),
    );
  });

  const activeMatch =
    matches.find(
      (match) =>
        Number(match.id) ===
        Number(editingMatchId),
    ) ?? null;

  function getRoundName(
    roundNumber,
    matchCount,
  ) {
    if (matchCount === 1) {
      return tournament.status ===
        'completed'
        ? 'Champion'
        : 'Final';
    }

    if (matchCount === 2) {
      return 'Semifinal';
    }

    if (matchCount === 4) {
      return 'Quarter Final';
    }

    return `Round ${roundNumber}`;
  }

  function getTeamName(
    match,
    teamKey,
    roundNumber,
  ) {
    const team =
      match[teamKey];

    if (team?.name) {
      return team.name;
    }

    return Number(roundNumber) === 1
      ? 'BYE'
      : 'TBD';
  }

  function getParticipantIds(match) {
    return [
      match.team1_id,
      match.team2_id,
    ].filter(
      (teamId) =>
        teamId !== null &&
        teamId !== undefined,
    );
  }

  function isAutomaticBye(match) {
    const participantIds =
      getParticipantIds(match);

    if (
      participantIds.length !== 1 ||
      match.winner_id === null ||
      match.winner_id === undefined
    ) {
      return false;
    }

    return (
      Number(participantIds[0]) ===
      Number(match.winner_id)
    );
  }

  function startEditing(match) {
    setEditingMatchId(match.id);

    setScore1(
      match.team1_score == null
        ? ''
        : String(match.team1_score),
    );

    setScore2(
      match.team2_score == null
        ? ''
        : String(match.team2_score),
    );

    setWinnerId(
      match.winner_id == null
        ? ''
        : String(match.winner_id),
    );

    setError('');
    setSuccessMessage('');
  }

  function cancelEditing() {
    if (saving) {
      return;
    }

    setEditingMatchId(null);
    setScore1('');
    setScore2('');
    setWinnerId('');
    setError('');
  }

  function updateWinner(
    firstScoreValue,
    secondScoreValue,
    match,
  ) {
    if (
      firstScoreValue === '' ||
      secondScoreValue === ''
    ) {
      setWinnerId('');
      return;
    }

    const firstScore = Number.parseInt(
      firstScoreValue,
      10,
    );

    const secondScore = Number.parseInt(
      secondScoreValue,
      10,
    );

    if (
      Number.isNaN(firstScore) ||
      Number.isNaN(secondScore)
    ) {
      setWinnerId('');
      return;
    }

    if (firstScore > secondScore) {
      setWinnerId(
        String(match.team1_id),
      );

      return;
    }

    if (secondScore > firstScore) {
      setWinnerId(
        String(match.team2_id),
      );

      return;
    }

    setWinnerId('');
  }

  function handleScore1Change(
    value,
    match,
  ) {
    setScore1(value);

    updateWinner(
      value,
      score2,
      match,
    );
  }

  function handleScore2Change(
    value,
    match,
  ) {
    setScore2(value);

    updateWinner(
      score1,
      value,
      match,
    );
  }

  async function saveScore(matchId) {
    setSaving(true);
    setError('');
    setSuccessMessage('');

    try {
      const response = await api.post(
        `/matches/${matchId}/score`,
        {
          team1_score:
            score1 === ''
              ? null
              : Number(score1),

          team2_score:
            score2 === ''
              ? null
              : Number(score2),

          winner_id:
            winnerId === ''
              ? null
              : Number(winnerId),
        },
      );

      setSuccessMessage(
        response.data.message ??
        'Skor berhasil disimpan.',
      );

      setEditingMatchId(null);
      setScore1('');
      setScore2('');
      setWinnerId('');

      if (onRefresh) {
        await onRefresh();
      }
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          'Skor pertandingan gagal disimpan.',
        ),
      );
    } finally {
      setSaving(false);
    }
  }

  if (rounds.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/70 p-12 text-center">
        <div className="mx-auto mb-5 grid h-14 w-14 place-items-center rounded-2xl border border-slate-700 bg-slate-800 text-xl font-black text-blue-400">
          B
        </div>

        <h3 className="mb-2 text-lg font-bold text-slate-100">
          Belum Ada Pertandingan
        </h3>

        <p className="text-sm text-slate-500">
          Bracket belum dibuat untuk
          turnamen ini.
        </p>
      </div>
    );
  }

  const firstRoundMatchCount =
    matchesByRound[rounds[0]]?.length ??
    1;

  const stageHeight = Math.max(
    firstRoundMatchCount * ROUND_UNIT,
    300,
  );

  return (
    <>
      {successMessage && (
        <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-bold text-emerald-300">
          {successMessage}
        </div>
      )}

      {error && !activeMatch && (
        <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm font-bold text-red-300">
          {error}
        </div>
      )}

      <div className="bracket-scroll">
        <div
          className="bracket-stage"
          style={{
            '--round-count':
              rounds.length,

            '--stage-height':
              `${stageHeight}px`,
          }}
        >
          {rounds.map(
            (
              roundNumber,
              roundIndex,
            ) => {
              const roundMatches =
                matchesByRound[
                roundNumber
                ];

              const roundName =
                getRoundName(
                  roundNumber,
                  roundMatches.length,
                );

              const isFinalRound =
                roundIndex ===
                rounds.length - 1;

              const roundMultiplier =
                2 ** roundIndex;

              return (
                <section
                  key={roundNumber}
                  className="bracket-round"
                >
                  <h2 className="bracket-round-title">
                    {roundName}
                  </h2>

                  <div className="bracket-round-track">
                    {roundMatches.map(
                      (
                        match,
                        matchIndex,
                      ) => {
                        const matchCenter =
                          (
                            matchIndex +
                            0.5
                          ) *
                          ROUND_UNIT *
                          roundMultiplier;

                        const matchTop =
                          matchCenter -
                          MATCH_CENTER;

                        const nextMatchIndex =
                          Math.floor(
                            matchIndex / 2,
                          );

                        const nextMultiplier =
                          2 **
                          (roundIndex + 1);

                        const targetCenter =
                          (
                            nextMatchIndex +
                            0.5
                          ) *
                          ROUND_UNIT *
                          nextMultiplier;

                        const connectorDistance =
                          Math.abs(
                            targetCenter -
                            matchCenter,
                          );

                        const connectorDirection =
                          targetCenter >=
                            matchCenter
                            ? 'down'
                            : 'up';

                        const team1Winner =
                          match.team1_id !==
                          null &&
                          match.winner_id !==
                          null &&
                          Number(
                            match.winner_id,
                          ) ===
                          Number(
                            match.team1_id,
                          );

                        const team2Winner =
                          match.team2_id !==
                          null &&
                          match.winner_id !==
                          null &&
                          Number(
                            match.winner_id,
                          ) ===
                          Number(
                            match.team2_id,
                          );

                        const canEdit =
                          Boolean(
                            match.team1_id,
                          ) &&
                          Boolean(
                            match.team2_id,
                          );

                        const automaticBye =
                          isAutomaticBye(
                            match,
                          );

                        const hasFooter =
                          editable ||
                          automaticBye;

                        return (
                          <div
                            key={match.id}
                            className={`bracket-match-wrapper ${match.winner_id
                                ? 'bracket-has-winner'
                                : ''
                              }`}
                            style={{
                              '--match-top':
                                `${matchTop}px`,

                              '--connector-distance':
                                `${connectorDistance}px`,

                              '--connector-origin':
                                `${MATCH_CENTER}px`,
                            }}
                          >
                            {!isFinalRound && (
                              <div
                                className={`bracket-connector-path bracket-connector-${connectorDirection} ${match.winner_id
                                    ? 'bracket-connector-active'
                                    : ''
                                  }`}
                              >
                                <span className="bracket-connector-out" />
                                <span className="bracket-connector-vertical" />
                                <span className="bracket-connector-in" />
                              </div>
                            )}

                            <article
                              className={`bracket-match-card ${hasFooter
                                  ? 'bracket-match-card-footer'
                                  : ''
                                }`}
                            >
                              <div
                                className={`bracket-team-row ${team1Winner
                                    ? 'bracket-team-winner'
                                    : ''
                                  }`}
                              >
                                <span
                                  className={`bracket-team-name ${match.team1
                                      ? ''
                                      : 'bracket-team-placeholder'
                                    }`}
                                >
                                  {getTeamName(
                                    match,
                                    'team1',
                                    roundNumber,
                                  )}
                                </span>

                                <strong
                                  className={`bracket-team-score ${team1Winner
                                      ? 'bracket-score-winner'
                                      : ''
                                    }`}
                                >
                                  {match.team1_score ??
                                    '-'}
                                </strong>
                              </div>

                              <div className="bracket-team-divider" />

                              <div
                                className={`bracket-team-row ${team2Winner
                                    ? 'bracket-team-winner'
                                    : ''
                                  }`}
                              >
                                <span
                                  className={`bracket-team-name ${match.team2
                                      ? ''
                                      : 'bracket-team-placeholder'
                                    }`}
                                >
                                  {getTeamName(
                                    match,
                                    'team2',
                                    roundNumber,
                                  )}
                                </span>

                                <strong
                                  className={`bracket-team-score ${team2Winner
                                      ? 'bracket-score-winner'
                                      : ''
                                    }`}
                                >
                                  {match.team2_score ??
                                    '-'}
                                </strong>
                              </div>

                              {hasFooter && (
                                <div className="bracket-match-actions">
                                  {automaticBye ? (
                                    <span className="bracket-auto-bye-badge">
                                      <span className="bracket-auto-bye-icon">
                                        ✓
                                      </span>

                                      Lolos Otomatis
                                    </span>
                                  ) : editable &&
                                    canEdit ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        startEditing(
                                          match,
                                        )
                                      }
                                      className="bracket-edit-button"
                                    >
                                      Edit Skor
                                    </button>
                                  ) : editable ? (
                                    <span className="bracket-waiting-label">
                                      Menunggu lawan
                                    </span>
                                  ) : null}
                                </div>
                              )}
                            </article>
                          </div>
                        );
                      },
                    )}
                  </div>
                </section>
              );
            },
          )}
        </div>
      </div>

      {activeMatch && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/80 p-5 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              cancelEditing();
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="score-editor-title"
            className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-700 bg-slate-900 shadow-2xl shadow-black/60"
          >
            <header className="flex items-start justify-between gap-5 border-b border-slate-800 px-6 py-5">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.18em] text-blue-400">
                  Match Score Editor
                </p>

                <h2
                  id="score-editor-title"
                  className="mt-2 text-xl font-black text-slate-50"
                >
                  Perbarui Skor
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Match #{activeMatch.id}
                </p>
              </div>

              <button
                type="button"
                onClick={cancelEditing}
                disabled={saving}
                aria-label="Tutup editor skor"
                className="grid h-10 w-10 place-items-center rounded-xl border border-slate-700 bg-slate-800 text-xl text-slate-400 transition hover:bg-slate-700 hover:text-slate-100 disabled:opacity-50"
              >
                ×
              </button>
            </header>

            <div className="space-y-4 p-6">
              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm font-bold text-red-300">
                  {error}
                </div>
              )}

              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <label
                  htmlFor="team1-score"
                  className="mb-3 flex items-center justify-between gap-4"
                >
                  <span className="font-bold text-slate-200">
                    {activeMatch.team1
                      ?.name ||
                      'Team 1'}
                  </span>

                  {Number(winnerId) ===
                    Number(
                      activeMatch.team1_id,
                    ) && (
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[9px] font-black uppercase text-emerald-300">
                        Winner
                      </span>
                    )}
                </label>

                <input
                  id="team1-score"
                  type="number"
                  min="0"
                  value={score1}
                  onChange={(event) =>
                    handleScore1Change(
                      event.target.value,
                      activeMatch,
                    )
                  }
                  className="h-14 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 text-center text-2xl font-black text-slate-50 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  placeholder="0"
                  autoFocus
                />
              </div>

              <div className="grid place-items-center">
                <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-slate-500">
                  Versus
                </span>
              </div>

              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4">
                <label
                  htmlFor="team2-score"
                  className="mb-3 flex items-center justify-between gap-4"
                >
                  <span className="font-bold text-slate-200">
                    {activeMatch.team2
                      ?.name ||
                      'Team 2'}
                  </span>

                  {Number(winnerId) ===
                    Number(
                      activeMatch.team2_id,
                    ) && (
                      <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2 py-1 text-[9px] font-black uppercase text-emerald-300">
                        Winner
                      </span>
                    )}
                </label>

                <input
                  id="team2-score"
                  type="number"
                  min="0"
                  value={score2}
                  onChange={(event) =>
                    handleScore2Change(
                      event.target.value,
                      activeMatch,
                    )
                  }
                  className="h-14 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 text-center text-2xl font-black text-slate-50 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                  placeholder="0"
                />
              </div>

              <div>
                <label
                  htmlFor="winner"
                  className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-500"
                >
                  Pemenang Pertandingan
                </label>

                <select
                  id="winner"
                  value={winnerId}
                  onChange={(event) =>
                    setWinnerId(
                      event.target.value,
                    )
                  }
                  className="h-12 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 text-sm font-bold text-slate-200 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                >
                  <option value="">
                    Belum ditentukan
                  </option>

                  <option
                    value={
                      activeMatch.team1_id
                    }
                  >
                    {
                      activeMatch.team1
                        ?.name
                    }
                  </option>

                  <option
                    value={
                      activeMatch.team2_id
                    }
                  >
                    {
                      activeMatch.team2
                        ?.name
                    }
                  </option>
                </select>
              </div>
            </div>

            <footer className="grid grid-cols-2 gap-3 border-t border-slate-800 bg-slate-950/40 px-6 py-5">
              <button
                type="button"
                onClick={cancelEditing}
                disabled={saving}
                className="min-h-12 rounded-xl border border-slate-700 bg-slate-800 px-4 text-sm font-bold text-slate-300 transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={() =>
                  saveScore(
                    activeMatch.id,
                  )
                }
                disabled={saving}
                className="min-h-12 rounded-xl bg-blue-600 px-4 text-sm font-bold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? 'Menyimpan...'
                  : 'Konfirmasi Skor'}
              </button>
            </footer>
          </section>
        </div>
      )}
    </>
  );
}