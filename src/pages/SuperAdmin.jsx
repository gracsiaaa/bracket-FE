import {
  useEffect,
  useState,
} from 'react';
import { Link } from 'react-router-dom';

import api, {
  getApiError,
} from '../api/client';
import useAuth from '../auth/useAuth';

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
      hour: '2-digit',
      minute: '2-digit',
    },
  ).format(new Date(dateValue));
}

export default function SuperAdmin() {
  const { user: currentUser } =
    useAuth();

  const [users, setUsers] =
    useState([]);
  const [loading, setLoading] =
    useState(true);
  const [updatingUserId, setUpdatingUserId] =
    useState(null);
  const [deletingUserId, setDeletingUserId] =
    useState(null);
  const [error, setError] =
    useState('');
  const [successMessage, setSuccessMessage] =
    useState('');

  useEffect(() => {
    let isActive = true;

    api
      .get('/admin/users')
      .then((response) => {
        if (!isActive) {
          return;
        }

        setUsers(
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
            'Gagal mengambil daftar pengguna.',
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

  async function handleRoleChange(
    selectedUser,
  ) {
    const newRole =
      !Boolean(
        selectedUser.is_superadmin,
      );

    const actionLabel = newRole
      ? 'memberikan hak superadmin kepada'
      : 'mencabut hak superadmin dari';

    const confirmed = window.confirm(
      `Anda yakin ingin ${actionLabel} "${selectedUser.username}"?`,
    );

    if (!confirmed) {
      return;
    }

    setUpdatingUserId(
      selectedUser.id,
    );
    setError('');
    setSuccessMessage('');

    try {
      const response = await api.patch(
        `/admin/users/${selectedUser.id}/role`,
        {
          is_superadmin: newRole,
        },
      );

      setUsers(
        (currentUsers) =>
          currentUsers.map(
            (userItem) =>
              userItem.id ===
                selectedUser.id
                ? {
                  ...userItem,
                  ...response.data.data,
                }
                : userItem,
          ),
      );

      setSuccessMessage(
        response.data.message ??
        'Hak akses berhasil diperbarui.',
      );
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          'Hak akses gagal diperbarui.',
        ),
      );
    } finally {
      setUpdatingUserId(null);
    }
  }

  async function handleDeleteUser(
    selectedUser,
  ) {
    const confirmed = window.confirm(
      `Hapus akun "${selectedUser.username}"? Seluruh turnamen, tim, pertandingan, dan token milik akun ini juga akan dihapus.`,
    );

    if (!confirmed) {
      return;
    }

    setDeletingUserId(
      selectedUser.id,
    );
    setError('');
    setSuccessMessage('');

    try {
      const response = await api.delete(
        `/admin/users/${selectedUser.id}`,
      );

      setUsers(
        (currentUsers) =>
          currentUsers.filter(
            (userItem) =>
              userItem.id !==
              selectedUser.id,
          ),
      );

      setSuccessMessage(
        response.data.message ??
        'Akun pengguna berhasil dihapus.',
      );
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          'Akun pengguna gagal dihapus.',
        ),
      );
    } finally {
      setDeletingUserId(null);
    }
  }

  const totalSuperAdmins =
    users.filter(
      (userItem) =>
        Boolean(
          userItem.is_superadmin,
        ),
    ).length;

  const totalOperators =
    users.length -
    totalSuperAdmins;

  const totalTournaments =
    users.reduce(
      (total, userItem) =>
        total +
        Number(
          userItem.tournaments_count ??
          0,
        ),
      0,
    );

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-950/90 px-5 py-6 backdrop-blur-xl md:px-10">
        <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-5">
          <Link
            to="/dashboard"
            className="flex items-center gap-3"
          >
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-sky-500 text-lg font-black text-white">
              B
            </span>

            <span className="grid gap-1">
              <strong className="text-slate-50">
                Bracket System
              </strong>

              <small className="text-xs text-slate-500">
                System Administration
              </small>
            </span>
          </Link>

          <div className="flex flex-wrap items-center gap-3">
            <div className="mr-2 hidden text-right sm:grid">
              <span className="text-xs text-slate-500">
                Superadmin
              </span>

              <strong className="text-sm text-slate-200">
                {currentUser?.username}
              </strong>
            </div>

            <Link
              to="/"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-700 bg-slate-800 px-4 text-sm font-bold text-slate-200 transition hover:bg-slate-700"
            >
              Public Site
            </Link>

            <Link
              to="/dashboard"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-bold text-white transition hover:bg-blue-500"
            >
              Dashboard
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-[1400px] px-5 py-10 md:px-10">
        <section className="mb-8 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="mb-2 text-xs font-black uppercase tracking-[0.18em] text-blue-400">
              Access Management
            </p>

            <h1 className="text-3xl font-black text-slate-50 md:text-4xl">
              System Administration
            </h1>

            <p className="mt-3 max-w-2xl leading-7 text-slate-400">
              Kelola akun operator, hak
              superadmin, dan seluruh data
              pengguna pada sistem bracket.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Users
              </span>

              <strong className="mt-2 block text-2xl text-slate-100">
                {users.length}
              </strong>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Superadmin
              </span>

              <strong className="mt-2 block text-2xl text-blue-400">
                {totalSuperAdmins}
              </strong>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Operator
              </span>

              <strong className="mt-2 block text-2xl text-slate-100">
                {totalOperators}
              </strong>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900 p-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                Tournament
              </span>

              <strong className="mt-2 block text-2xl text-emerald-400">
                {totalTournaments}
              </strong>
            </div>
          </div>
        </section>

        {successMessage && (
          <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm font-bold text-emerald-300">
            {successMessage}
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm font-bold text-red-300">
            {error}
          </div>
        )}

        <section className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/80 shadow-2xl shadow-black/20">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 px-6 py-5">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-400">
                Account Database
              </p>

              <h2 className="mt-2 text-xl font-black text-slate-50">
                Registered Users
              </h2>
            </div>

            <span className="rounded-full border border-slate-700 bg-slate-950 px-4 py-2 text-xs font-bold text-slate-400">
              {users.length} accounts
            </span>
          </div>

          {loading ? (
            <div className="grid min-h-[360px] place-items-center">
              <div className="grid place-items-center gap-4 text-slate-400">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-800 border-t-blue-500" />

                <p>
                  Mengambil data pengguna...
                </p>
              </div>
            </div>
          ) : users.length === 0 ? (
            <div className="grid min-h-[360px] place-items-center px-6 text-center">
              <div>
                <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-slate-800 text-xl font-black text-blue-400">
                  U
                </div>

                <h3 className="mt-5 text-lg font-bold text-slate-100">
                  Belum ada pengguna
                </h3>

                <p className="mt-2 text-slate-500">
                  Data akun akan tampil di
                  bagian ini.
                </p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/60 text-left">
                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-wider text-slate-500">
                      User
                    </th>

                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-wider text-slate-500">
                      Role
                    </th>

                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-wider text-slate-500">
                      Tournaments
                    </th>

                    <th className="px-6 py-4 text-[10px] font-black uppercase tracking-wider text-slate-500">
                      Registered
                    </th>

                    <th className="px-6 py-4 text-right text-[10px] font-black uppercase tracking-wider text-slate-500">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {users.map(
                    (userItem) => {
                      const isCurrentUser =
                        Number(
                          userItem.id,
                        ) ===
                        Number(
                          currentUser?.id,
                        );

                      const isUpdating =
                        updatingUserId ===
                        userItem.id;

                      const isDeleting =
                        deletingUserId ===
                        userItem.id;

                      return (
                        <tr
                          key={userItem.id}
                          className="border-b border-slate-800/80 transition last:border-b-0 hover:bg-slate-800/30"
                        >
                          <td className="px-6 py-5">
                            <div className="flex items-center gap-3">
                              <div className="grid h-11 w-11 place-items-center rounded-xl border border-slate-700 bg-slate-800 font-black uppercase text-blue-400">
                                {userItem.username
                                  ?.charAt(0) ||
                                  'U'}
                              </div>

                              <div>
                                <strong className="block text-slate-100">
                                  {
                                    userItem.username
                                  }
                                </strong>

                                <span className="mt-1 block text-xs text-slate-500">
                                  ID #
                                  {userItem.id}

                                  {isCurrentUser &&
                                    ' • Current account'}
                                </span>
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-5">
                            {Boolean(
                              userItem.is_superadmin,
                            ) ? (
                              <span className="inline-flex rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-blue-300">
                                Superadmin
                              </span>
                            ) : (
                              <span className="inline-flex rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-slate-400">
                                Operator
                              </span>
                            )}
                          </td>

                          <td className="px-6 py-5">
                            <strong className="text-slate-200">
                              {userItem.tournaments_count ??
                                0}
                            </strong>
                          </td>

                          <td className="px-6 py-5 text-sm text-slate-400">
                            {formatDate(
                              userItem.created_at,
                            )}
                          </td>

                          <td className="px-6 py-5">
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  handleRoleChange(
                                    userItem,
                                  )
                                }
                                disabled={
                                  isCurrentUser ||
                                  isUpdating ||
                                  isDeleting
                                }
                                className={`inline-flex min-h-10 items-center justify-center rounded-lg border px-3 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${Boolean(
                                  userItem.is_superadmin,
                                )
                                    ? 'border-orange-500/30 bg-orange-500/10 text-orange-300 hover:bg-orange-500/20'
                                    : 'border-blue-500/30 bg-blue-500/10 text-blue-300 hover:bg-blue-500/20'
                                  }`}
                              >
                                {isUpdating
                                  ? 'Updating...'
                                  : Boolean(
                                    userItem.is_superadmin,
                                  )
                                    ? 'Make Operator'
                                    : 'Make Admin'}
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  handleDeleteUser(
                                    userItem,
                                  )
                                }
                                disabled={
                                  isCurrentUser ||
                                  isDeleting ||
                                  isUpdating
                                }
                                className="inline-flex min-h-10 items-center justify-center rounded-lg border border-red-500/30 bg-red-500/10 px-3 text-xs font-bold text-red-300 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                {isDeleting
                                  ? 'Deleting...'
                                  : 'Delete'}
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    },
                  )}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}