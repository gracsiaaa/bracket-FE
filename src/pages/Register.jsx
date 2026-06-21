import { useState } from 'react';

import {
  Link,
  Navigate,
  useNavigate,
} from 'react-router-dom';

import useAuth from '../auth/useAuth';
import { getApiError } from '../api/client';

export default function Register() {
  const {
    register,
    isAuthenticated,
  } = useAuth();

  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    password_confirmation: '',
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

    if (
      formData.password !==
      formData.password_confirmation
    ) {
      setError(
        'Konfirmasi password tidak sama dengan password.',
      );

      return;
    }

    setSubmitting(true);

    try {
      await register({
        username: formData.username.trim(),
        password: formData.password,
        password_confirmation:
          formData.password_confirmation,
      });

      navigate('/dashboard', {
        replace: true,
      });
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          'Registrasi gagal. Periksa kembali data Anda.',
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
          <h2>Buat akun operator</h2>

          <p>
            Akun operator digunakan untuk membuat
            dan mengelola turnamen.
          </p>
        </div>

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
              placeholder="Minimal 3 karakter"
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
              placeholder="Minimal 8 karakter"
              autoComplete="new-password"
              minLength={8}
              disabled={submitting}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password_confirmation">
              Konfirmasi Password
            </label>

            <input
              id="password_confirmation"
              name="password_confirmation"
              type="password"
              value={
                formData.password_confirmation
              }
              onChange={handleChange}
              placeholder="Ulangi password"
              autoComplete="new-password"
              minLength={8}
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
              ? 'Membuat akun...'
              : 'Daftar'}
          </button>
        </form>

        <p className="auth-footer">
          Sudah memiliki akun?{' '}
          <Link to="/login">
            Masuk di sini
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