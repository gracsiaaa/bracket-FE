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

function getStatusLabel(status) {
  switch (status) {
    case 'registration':
      return 'Registration';
    case 'ongoing':
      return 'Ongoing';
    case 'completed':
      return 'Completed';
    default:
      return status || 'Unknown';
  }
}

export default function ManageTournament() {
  const { id } = useParams();

  const [tournament, setTournament] =
    useState(null);
  const [loading, setLoading] =
    useState(true);
  const [submitting, setSubmitting] =
    useState(false);
  const [generating, setGenerating] =
    useState(false);
  const [deletingTeamId, setDeletingTeamId] =
    useState(null);
  const [error, setError] =
    useState('');
  const [successMessage, setSuccessMessage] =
    useState('');

  const [formData, setFormData] = useState({
    name: '',
    contact_person: '',
  });

  useEffect(() => {
    let isActive = true;

    api
      .get(`/my/tournaments/${id}`)
      .then((response) => {
        if (!isActive) {
          return;
        }

        setTournament(response.data.data);
      })
      .catch((requestError) => {
        if (!isActive) {
          return;
        }

        setError(
          getApiError(
            requestError,
            'Gagal mengambil detail turnamen.',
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

  function handleChange(event) {
    const {
      name,
      value,
    } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    setError('');
    setSuccessMessage('');
  }

  async function handleAddTeam(event) {
    event.preventDefault();

    const teamName = formData.name.trim();
    const contactPerson =
      formData.contact_person.trim();

    if (!teamName) {
      setError('Nama tim wajib diisi.');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccessMessage('');

    try {
      const response = await api.post(
        `/tournaments/${id}/teams`,
        {
          name: teamName,
          contact_person:
            contactPerson || null,
        },
      );

      setTournament(
        (currentTournament) => ({
          ...currentTournament,
          teams: [
            ...(currentTournament.teams ?? []),
            response.data.data,
          ],
          teams_count:
            (currentTournament.teams?.length ??
              currentTournament.teams_count ??
              0) + 1,
        }),
      );

      setFormData({
        name: '',
        contact_person: '',
      });

      setSuccessMessage(
        response.data.message ??
        'Tim berhasil ditambahkan.',
      );
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          'Tim gagal ditambahkan.',
        ),
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteTeam(team) {
    const confirmed = window.confirm(
      `Hapus tim "${team.name}" dari turnamen ini?`,
    );

    if (!confirmed) {
      return;
    }

    setDeletingTeamId(team.id);
    setError('');
    setSuccessMessage('');

    try {
      const response = await api.delete(
        `/tournaments/${id}/teams/${team.id}`,
      );

      setTournament(
        (currentTournament) => {
          const updatedTeams =
            currentTournament.teams.filter(
              (item) => item.id !== team.id,
            );

          return {
            ...currentTournament,
            teams: updatedTeams,
            teams_count: updatedTeams.length,
          };
        },
      );

      setSuccessMessage(
        response.data.message ??
        'Tim berhasil dihapus.',
      );
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          'Tim gagal dihapus.',
        ),
      );
    } finally {
      setDeletingTeamId(null);
    }
  }

  async function handleGenerateBracket() {
    const confirmed = window.confirm(
      'Generate bracket sekarang? Setelah bracket dibuat, daftar tim tidak dapat diubah.',
    );

    if (!confirmed) {
      return;
    }

    setGenerating(true);
    setError('');
    setSuccessMessage('');

    try {
      const response = await api.post(
        `/tournaments/${id}/generate`,
      );

      setTournament(response.data.data);

      setSuccessMessage(
        response.data.message ??
        'Bracket berhasil dibuat.',
      );
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          'Bracket gagal dibuat.',
        ),
      );
    } finally {
      setGenerating(false);
    }
  }

  if (loading) {
    return (
      <div className="page-loading">
        <div className="loading-spinner" />

        <p>
          Mengambil detail turnamen...
        </p>
      </div>
    );
  }

  if (!tournament) {
    return (
      <main className="manage-error-page">
        <section className="manage-error-card">
          <span>!</span>

          <h1>
            Turnamen tidak dapat dibuka
          </h1>

          <p>
            {error ||
              'Data turnamen tidak ditemukan.'}
          </p>

          <Link
            to="/dashboard"
            className="button button-primary"
          >
            Kembali ke Dashboard
          </Link>
        </section>
      </main>
    );
  }

  const teams = tournament.teams ?? [];
  const teamCount = teams.length;
  const maximumTeams =
    Number(tournament.max_teams) || 0;
  const remainingSlots =
    maximumTeams - teamCount;
  const isRegistration =
    tournament.status === 'registration';
  const canGenerate =
    isRegistration && teamCount >= 2;

  return (
    <main className="manage-page">
      <header className="manage-header">
        <div>
          <Link
            to="/dashboard"
            className="manage-back-link"
          >
            ← Operator Dashboard
          </Link>

          <div className="manage-title-row">
            <div>
              <p className="dashboard-eyebrow">
                Manage Tournament
              </p>

              <h1>
                {tournament.name}
              </h1>

              <p>
                {tournament.game}
                {' • '}
                {maximumTeams} Team Slots
              </p>
            </div>

            <span
              className={`status-badge status-${tournament.status}`}
            >
              {getStatusLabel(
                tournament.status,
              )}
            </span>
          </div>
        </div>

        <Link
          to={`/tournaments/${tournament.id}`}
          className="button button-secondary"
        >
          View Public Bracket
        </Link>
      </header>

      <div className="manage-container">
        {successMessage && (
          <div className="alert alert-success">
            {successMessage}
          </div>
        )}

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <section className="manage-statistics">
          <div>
            <span>
              Registered Teams
            </span>

            <strong>
              {teamCount}
            </strong>
          </div>

          <div>
            <span>
              Maximum Teams
            </span>

            <strong>
              {maximumTeams}
            </strong>
          </div>

          <div>
            <span>
              Remaining Slots
            </span>

            <strong>
              {remainingSlots}
            </strong>
          </div>

          <div>
            <span>
              Total Matches
            </span>

            <strong>
              {tournament.matches?.length ??
                tournament.matches_count ??
                0}
            </strong>
          </div>
        </section>

        <div className="manage-layout">
          <aside className="team-form-panel">
            <div className="panel-heading">
              <p className="card-label">
                Team Registration
              </p>

              <h2>
                Add New Team
              </h2>

              <p>
                Tim hanya dapat ditambahkan
                sebelum bracket dibuat.
              </p>
            </div>

            {isRegistration ? (
              <form
                className="create-form"
                onSubmit={handleAddTeam}
              >
                <div className="form-group">
                  <label htmlFor="name">
                    Team Name
                  </label>

                  <input
                    id="name"
                    name="name"
                    type="text"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Contoh: Team Alpha"
                    maxLength={255}
                    disabled={
                      submitting ||
                      remainingSlots <= 0
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="contact_person">
                    Contact Person
                  </label>

                  <input
                    id="contact_person"
                    name="contact_person"
                    type="text"
                    value={
                      formData.contact_person
                    }
                    onChange={handleChange}
                    placeholder="Nama atau nomor kontak"
                    maxLength={255}
                    disabled={
                      submitting ||
                      remainingSlots <= 0
                    }
                  />
                </div>

                <button
                  type="submit"
                  className="button button-primary button-full"
                  disabled={
                    submitting ||
                    remainingSlots <= 0
                  }
                >
                  {submitting
                    ? 'Adding Team...'
                    : remainingSlots <= 0
                      ? 'All Slots Filled'
                      : 'Add Team'}
                </button>
              </form>
            ) : (
              <div className="roster-locked">
                <span>
                  🔒
                </span>

                <h3>
                  Roster Locked
                </h3>

                <p>
                  Daftar tim tidak dapat diubah
                  karena bracket sudah dibuat.
                </p>
              </div>
            )}

            <div className="generate-panel">
              <div>
                <span>
                  Bracket Generator
                </span>

                <strong>
                  {isRegistration
                    ? 'Ready for setup'
                    : 'Bracket generated'}
                </strong>
              </div>

              {isRegistration ? (
                <>
                  <p>
                    Minimal dua tim diperlukan.
                    Posisi tim akan diacak saat
                    bracket dibuat.
                  </p>

                  <button
                    type="button"
                    className="button button-success button-full"
                    onClick={
                      handleGenerateBracket
                    }
                    disabled={
                      generating ||
                      !canGenerate
                    }
                  >
                    {generating
                      ? 'Generating...'
                      : 'Generate Bracket'}
                  </button>

                  {teamCount < 2 && (
                    <small>
                      Tambahkan minimal dua tim
                      untuk melanjutkan.
                    </small>
                  )}
                </>
              ) : (
                <Link
                  to={`/dashboard/tournaments/${tournament.id}/bracket`}
                  className="button button-primary button-full"
                >
                  Open Bracket Editor
                </Link>
              )}
            </div>
          </aside>

          <section className="roster-panel">
            <div className="roster-heading">
              <div>
                <p className="card-label">
                  Tournament Roster
                </p>

                <h2>
                  Registered Teams
                </h2>
              </div>

              <span>
                {teamCount}/{maximumTeams}
              </span>
            </div>

            <div className="slot-progress">
              <div
                style={{
                  width: `${maximumTeams > 0
                      ? Math.min(
                        100,
                        (teamCount /
                          maximumTeams) *
                        100,
                      )
                      : 0
                    }%`,
                }}
              />
            </div>

            {teams.length === 0 ? (
              <div className="roster-empty">
                <span>
                  T
                </span>

                <h3>
                  Belum ada tim
                </h3>

                <p>
                  Tambahkan tim melalui form
                  registrasi di sebelah kiri.
                </p>
              </div>
            ) : (
              <div className="team-list">
                {teams.map(
                  (team, index) => (
                    <article
                      key={team.id}
                      className="team-card"
                    >
                      <div className="team-number">
                        {String(
                          index + 1,
                        ).padStart(2, '0')}
                      </div>

                      <div className="team-information">
                        <h3>
                          {team.name}
                        </h3>

                        <p>
                          Contact:{' '}
                          <strong>
                            {team.contact_person ||
                              'Tidak tersedia'}
                          </strong>
                        </p>
                      </div>

                      <span className="team-status">
                        {team.status ||
                          'approved'}
                      </span>

                      {isRegistration && (
                        <button
                          type="button"
                          className="team-delete-button"
                          onClick={() =>
                            handleDeleteTeam(
                              team,
                            )
                          }
                          disabled={
                            deletingTeamId ===
                            team.id
                          }
                        >
                          {deletingTeamId ===
                            team.id
                            ? 'Deleting...'
                            : 'Delete'}
                        </button>
                      )}
                    </article>
                  ),
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}