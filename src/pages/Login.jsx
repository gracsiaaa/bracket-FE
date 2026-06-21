import { useState } from 'react';

import {
  Link,
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom';

import useAuth from '../auth/useAuth';
import { getApiError } from '../api/client';

export default function Login() {
  const {
    login,
    isAuthenticated,
  } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();
  const successMessage =
    location.state?.message ?? '';

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  const [error, setError] = useState('');
  const [submitting, setSubmitting] =
    useState(false);

  if (isAuthenticated) {
    return (
      <Navigate
        to="/dashboard"
        replace
      />
    );
  }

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
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setError('');
    setSubmitting(true);

    try {
      await login({
        username: formData.username.trim(),
        password: formData.password,
      });

      const destination =
        location.state?.from || '/dashboard';

      navigate(destination, {
        replace: true,
      });
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          'Login gagal. Periksa username dan password.',
        ),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand">
          <div className="auth-logo">
            B
          </div>

          <div>
            <p className="auth-eyebrow">
              Tournament Management
            </p>

            <h1>Bracket System</h1>
          </div>
        </div>

        <div className="auth-heading">
          <h2>Masuk ke akun Anda</h2>

          <p>
            Kelola turnamen, tim, pertandingan,
            dan skor melalui dashboard operator.
          </p>
        </div>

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

        <form
          className="auth-form"
          onSubmit={handleSubmit}
        >
          <div className="form-group">
            <label htmlFor="username">
              Username
            </label>

            <input
              id="username"
              name="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              placeholder="Masukkan username"
              autoComplete="username"
              disabled={submitting}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">
              Password
            </label>

            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Masukkan password"
              autoComplete="current-password"
              disabled={submitting}
              required
            />
          </div>

          <button
            type="submit"
            className="button button-primary button-full"
            disabled={submitting}
          >
            {submitting
              ? 'Memproses login...'
              : 'Masuk'}
          </button>
        </form>

        <p className="auth-footer">
          Belum memiliki akun?{' '}
          <Link to="/register">
            Daftar sebagai operator
          </Link>
        </p>

        <Link
          to="/"
          className="back-link"
        >
          ← Kembali ke halaman utama
        </Link>
      </section>
    </main>
  );
}