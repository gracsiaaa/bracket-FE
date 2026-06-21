import {
  useEffect,
  useState,
} from 'react';
import {
  Link,
  useNavigate,
} from 'react-router-dom';

import api, {
  getApiError,
} from '../api/client';
import useAuth from '../auth/useAuth';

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

function formatDate(dateValue) {
  if (!dateValue) {
    return '-';
  }

  return new Intl.DateTimeFormat(
    'id-ID',
    {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    },
  ).format(new Date(dateValue));
}

export default function Dashboard() {
  const {
    user,
    logout,
    isSuperAdmin,
  } = useAuth();

  const navigate = useNavigate();

  const [tournaments, setTournaments] =
    useState([]);
  const [loading, setLoading] =
    useState(true);
  const [submitting, setSubmitting] =
    useState(false);
  const [loggingOut, setLoggingOut] =
    useState(false);
  const [deletingId, setDeletingId] =
    useState(null);
  const [error, setError] =
    useState('');
  const [successMessage, setSuccessMessage] =
    useState('');

  const [formData, setFormData] = useState({
    name: '',
    game: '',
    max_teams: '8',
  });

  useEffect(() => {
    let isActive = true;

    api
      .get('/my/tournaments')
      .then((response) => {
        if (!isActive) {
          return;
        }

        setTournaments(
          response.data.data ?? [],
        );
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

    return () => {
      isActive = false;
    };
  }, []);

  function handleChange(event) {
    const {
      name,
      value,
    } = event.target;

    setFormData((currentData) => ({
      ...currentData,
      [name]: value,
    }));

    if (error) {
      setError('');
    }

    if (successMessage) {
      setSuccessMessage('');
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setSuccessMessage('');

    const tournamentName =
      formData.name.trim();
    const gameName =
      formData.game.trim();

    if (!tournamentName || !gameName) {
      setError(
        'Nama turnamen dan nama game wajib diisi.',
      );

      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post(
        '/tournaments',
        {
          name: tournamentName,
          game: gameName,
          max_teams: Number(
            formData.max_teams,
          ),
        },
      );

      setTournaments(
        (currentTournaments) => [
          response.data.data,
          ...currentTournaments,
        ],
      );

      setFormData({
        name: '',
        game: '',
        max_teams: '8',
      });

      setSuccessMessage(
        response.data.message ??
        'Tournament berhasil dibuat.',
      );
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          'Tournament gagal dibuat.',
        ),
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(tournament) {
    const confirmed = window.confirm(
      `Hapus tournament "${tournament.name}"? Data tim dan pertandingan yang berkaitan juga dapat ikut terhapus.`,
    );

    if (!confirmed) {
      return;
    }

    setDeletingId(tournament.id);
    setError('');
    setSuccessMessage('');

    try {
      const response = await api.delete(
        `/tournaments/${tournament.id}`,
      );

      setTournaments(
        (currentTournaments) =>
          currentTournaments.filter(
            (item) =>
              item.id !== tournament.id,
          ),
      );

      setSuccessMessage(
        response.data.message ??
        'Tournament berhasil dihapus.',
      );
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          'Tournament gagal dihapus.',
        ),
      );
    } finally {
      setDeletingId(null);
    }
  }

  async function handleLogout() {
    setLoggingOut(true);

    await logout();

    navigate('/login', {
      replace: true,
      state: {
        message:
          'Anda berhasil logout.',
      },
    });
  }

  const totalOngoing =
    tournaments.filter(
      (tournament) =>
        tournament.status === 'ongoing',
    ).length;

  const totalCompleted =
    tournaments.filter(
      (tournament) =>
        tournament.status === 'completed',
    ).length;

  return (
    <main className="operator-dashboard">
      <header className="operator-header">
        <Link
          to="/"
          className="operator-brand"
        >
          <span className="operator-logo">
            B
          </span>

          <span>
            <strong>
              Bracket System
            </strong>

            <small>
              Operator Control Panel
            </small>
          </span>
        </Link>

        <div className="operator-account">
          <div className="operator-profile">
            <span>Logged in as</span>

            <strong>
              {user?.username}
            </strong>

            {isSuperAdmin && (
              <small>
                Superadmin
              </small>
            )}
          </div>

          <Link
            to="/"
            className="button button-secondary"
          >
            Public Site
          </Link>

          {isSuperAdmin && (
            <Link
              to="/admin"
              className="button button-primary"
            >
              System Administration
            </Link>
          )}

          <button
            type="button"
            className="button button-danger-outline"
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut
              ? 'Logging out...'
              : 'Logout'}
          </button>
        </div>
      </header>

      <div className="operator-container">
        <section className="operator-title">
          <div>
            <p className="dashboard-eyebrow">
              Tournament Management
            </p>

            <h1>
              Operator Dashboard
            </h1>

            <p>
              Buat, pantau, dan kelola
              database turnamen Anda.
            </p>
          </div>

          <div className="operator-summary">
            <div>
              <span>Total</span>

              <strong>
                {tournaments.length}
              </strong>
            </div>

            <div>
              <span>Ongoing</span>

              <strong>
                {totalOngoing}
              </strong>
            </div>

            <div>
              <span>Completed</span>

              <strong>
                {totalCompleted}
              </strong>
            </div>
          </div>
        </section>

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

        <div className="operator-layout">
          <aside className="create-panel">
            <div className="panel-heading">
              <p className="card-label">
                Create New
              </p>

              <h2>
                New Tournament
              </h2>

              <p>
                Buat database turnamen baru
                untuk mulai menambahkan tim
                dan menyusun bracket.
              </p>
            </div>

            <form
              className="create-form"
              onSubmit={handleSubmit}
            >
              <div className="form-group">
                <label htmlFor="name">
                  Tournament Name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Contoh: MPL Campus 2026"
                  maxLength={255}
                  disabled={submitting}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="game">
                  Game
                </label>

                <input
                  id="game"
                  name="game"
                  type="text"
                  value={formData.game}
                  onChange={handleChange}
                  placeholder="Contoh: Mobile Legends"
                  maxLength={255}
                  disabled={submitting}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="max_teams">
                  Maximum Teams
                </label>

                <select
                  id="max_teams"
                  name="max_teams"
                  value={
                    formData.max_teams
                  }
                  onChange={handleChange}
                  disabled={submitting}
                >
                  <option value="4">
                    4 Teams
                  </option>

                  <option value="8">
                    8 Teams
                  </option>

                  <option value="16">
                    16 Teams
                  </option>

                  <option value="32">
                    32 Teams
                  </option>
                </select>
              </div>

              <button
                type="submit"
                className="button button-primary button-full"
                disabled={submitting}
              >
                {submitting
                  ? 'Creating...'
                  : 'Create Tournament'}
              </button>
            </form>
          </aside>

          <section className="database-panel">
            <div className="database-heading">
              <div>
                <p className="card-label">
                  Tournament Database
                </p>

                <h2>
                  Active Databases
                </h2>
              </div>

              <span>
                {tournaments.length} items
              </span>
            </div>

            {loading && (
              <div className="dashboard-state">
                <div className="loading-spinner" />

                <p>
                  Loading tournament data...
                </p>
              </div>
            )}

            {!loading &&
              tournaments.length === 0 && (
                <div className="dashboard-empty">
                  <span>
                    B
                  </span>

                  <h3>
                    No tournament found
                  </h3>

                  <p>
                    Gunakan form di sebelah
                    kiri untuk membuat turnamen
                    pertama Anda.
                  </p>
                </div>
              )}

            {!loading &&
              tournaments.length > 0 && (
                <div className="database-list">
                  {tournaments.map(
                    (tournament) => (
                      <article
                        key={tournament.id}
                        className="database-card"
                      >
                        <div className="database-card-top">
                          <div>
                            <span
                              className={`status-badge status-${tournament.status}`}
                            >
                              {getStatusLabel(
                                tournament.status,
                              )}
                            </span>

                            <h3>
                              {
                                tournament.name
                              }
                            </h3>

                            <p>
                              {tournament.game}
                            </p>
                          </div>

                          <span className="database-number">
                            #{tournament.id}
                          </span>
                        </div>

                        <div className="database-information">
                          <div>
                            <span>
                              Teams
                            </span>

                            <strong>
                              {tournament.teams_count ??
                                tournament
                                  .teams
                                  ?.length ??
                                0}
                              /
                              {
                                tournament.max_teams
                              }
                            </strong>
                          </div>

                          <div>
                            <span>
                              Matches
                            </span>

                            <strong>
                              {tournament.matches_count ??
                                tournament
                                  .matches
                                  ?.length ??
                                0}
                            </strong>
                          </div>

                          <div>
                            <span>
                              Created
                            </span>

                            <strong>
                              {formatDate(
                                tournament.created_at,
                              )}
                            </strong>
                          </div>
                        </div>
                        <div className="database-actions">
                          <Link
                            to={`/dashboard/tournaments/${tournament.id}`}
                            className="button button-primary database-action-main"
                          >
                            Manage Tournament
                          </Link>

                          <Link
                            to={`/tournaments/${tournament.id}`}
                            className="button button-secondary"
                          >
                            Bracket
                          </Link>

                          <button
                            type="button"
                            className="button button-danger"
                            onClick={() =>
                              handleDelete(tournament)
                            }
                            disabled={
                              deletingId === tournament.id
                            }
                          >
                            {deletingId === tournament.id
                              ? 'Deleting...'
                              : 'Delete'}
                          </button>
                        </div>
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