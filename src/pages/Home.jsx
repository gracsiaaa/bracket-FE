import {
  useEffect,
  useState,
} from 'react';
import { Link } from 'react-router-dom';

import api, {
  getApiError,
} from '../api/client';
import useAuth from '../auth/useAuth';

export default function Home() {
  const {
    user,
    isAuthenticated,
  } = useAuth();

  const [tournaments, setTournaments] =
    useState([]);
  const [loading, setLoading] =
    useState(true);
  const [error, setError] =
    useState('');

  useEffect(() => {
    let isActive = true;

    api
      .get('/tournaments')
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
            'Gagal mengambil daftar turnamen.',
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

  function getStatusLabel(status) {
    if (status === 'completed') {
      return 'Selesai';
    }

    if (status === 'ongoing') {
      return 'Berlangsung';
    }

    return 'Persiapan';
  }

  return (
    <main className="home-page">
      <header className="home-navigation">
        <Link
          to="/"
          className="home-brand"
        >
          <span className="home-brand-logo">
            B
          </span>

          <span>
            <strong>Bracket System</strong>
            <small>
              Tournament Management
            </small>
          </span>
        </Link>

        <nav className="home-navigation-actions">
          {isAuthenticated ? (
            <>
              <span className="navigation-user">
                Halo, {user?.username}
              </span>

              <Link
                to="/dashboard"
                className="button button-primary"
              >
                Dashboard
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="navigation-link"
              >
                Login
              </Link>

              <Link
                to="/register"
                className="button button-primary"
              >
                Buat Akun
              </Link>
            </>
          )}
        </nav>
      </header>

      <section className="home-hero">
        <div className="hero-content">
          <p className="hero-eyebrow">
            Esports Tournament Platform
          </p>

          <h1>
            Kelola turnamen dan bracket
            dengan lebih mudah.
          </h1>

          <p className="hero-description">
            Pantau pertandingan, skor, tim,
            dan perkembangan bracket secara
            langsung melalui satu platform.
          </p>

          <div className="hero-actions">
            <a
              href="#tournaments"
              className="button button-primary"
            >
              Lihat Turnamen
            </a>

            {isAuthenticated ? (
              <Link
                to="/dashboard"
                className="button button-secondary"
              >
                Kelola Turnamen
              </Link>
            ) : (
              <Link
                to="/register"
                className="button button-secondary"
              >
                Mulai Sekarang
              </Link>
            )}
          </div>
        </div>

        <div className="hero-panel">
          <div className="hero-panel-header">
            <span>Live Bracket</span>
            <span className="live-indicator">
              Online
            </span>
          </div>

          <div className="hero-match">
            <div>
              <span>Team Alpha</span>
              <strong>2</strong>
            </div>

            <div>
              <span>Team Bravo</span>
              <strong>1</strong>
            </div>
          </div>

          <div className="hero-match">
            <div>
              <span>Team Phoenix</span>
              <strong>-</strong>
            </div>

            <div>
              <span>Team Galaxy</span>
              <strong>-</strong>
            </div>
          </div>

          <p className="hero-panel-footer">
            Bracket diperbarui berdasarkan
            data pertandingan dari Laravel.
          </p>
        </div>
      </section>

      <section
        id="tournaments"
        className="tournament-section"
      >
        <div className="section-heading">
          <div>
            <p className="section-eyebrow">
              Tournament List
            </p>

            <h2>Turnamen Tersedia</h2>
          </div>

          <span className="tournament-count">
            {tournaments.length} turnamen
          </span>
        </div>

        {loading && (
          <div className="tournament-state">
            <div className="loading-spinner" />

            <p>
              Mengambil data turnamen...
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        {!loading &&
          !error &&
          tournaments.length === 0 && (
            <div className="tournament-empty">
              <span className="empty-icon">
                B
              </span>

              <h3>
                Belum ada turnamen
              </h3>

              <p>
                Turnamen yang dibuat melalui
                dashboard akan tampil di halaman
                ini.
              </p>

              {isAuthenticated && (
                <Link
                  to="/dashboard"
                  className="button button-primary"
                >
                  Buat Turnamen
                </Link>
              )}
            </div>
          )}

        {!loading &&
          !error &&
          tournaments.length > 0 && (
            <div className="tournament-grid">
              {tournaments.map(
                (tournament) => (
                  <article
                    key={tournament.id}
                    className="tournament-card"
                  >
                    <div className="tournament-card-header">
                      <span
                        className={`status-badge status-${tournament.status}`}
                      >
                        {getStatusLabel(
                          tournament.status,
                        )}
                      </span>

                      <span className="tournament-id">
                        #{tournament.id}
                      </span>
                    </div>

                    <div className="tournament-card-content">
                      <p className="tournament-game">
                        {tournament.game ||
                          'Game belum ditentukan'}
                      </p>

                      <h3>
                        {tournament.name}
                      </h3>

                      <div className="tournament-meta">
                        <div>
                          <span>Slot</span>
                          <strong>
                            {tournament.max_teams ??
                              0}{' '}
                            Tim
                          </strong>
                        </div>

                        <div>
                          <span>Terdaftar</span>
                          <strong>
                            {tournament.teams_count ?? 0}{' '}
                            Tim
                          </strong>
                        </div>

                        <div>
                          <span>Match</span>
                          <strong>
                            {tournament.matches_count ?? 0}
                          </strong>
                        </div>
                      </div>
                    </div>

                    <div className="tournament-card-footer">
                      <Link
                        to={`/tournaments/${tournament.id}`}
                        className="button button-primary button-full"
                      >
                        Lihat Bracket
                      </Link>
                    </div>
                  </article>
                ),
              )}
            </div>
          )}
      </section>

      <footer className="home-footer">
        <div>
          <strong>Bracket System</strong>

          <p>
            React frontend dengan Laravel API.
          </p>
        </div>

        <span>
          Tournament Management Platform
        </span>
      </footer>
    </main>
  );
}