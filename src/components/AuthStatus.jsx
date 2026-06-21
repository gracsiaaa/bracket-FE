import useAuth from '../auth/useAuth';

export default function AuthStatus() {
  const {
    user,
    loading,
    isAuthenticated,
    isSuperAdmin,
    logout,
    refreshUser,
  } = useAuth();

  if (loading) {
    return (
      <div>
        Sedang memeriksa autentikasi...
      </div>
    );
  }

  return (
    <div
      style={{
        padding: '24px',
        fontFamily: 'Arial, sans-serif',
      }}
    >
      <h1>Pengujian Autentikasi React</h1>

      <p>
        Status login:{' '}
        <strong>
          {isAuthenticated
            ? 'Sudah login'
            : 'Belum login'}
        </strong>
      </p>

      {user ? (
        <>
          <p>
            ID pengguna: {user.id}
          </p>

          <p>
            Username: {user.username}
          </p>

          <p>
            Superadmin:{' '}
            {isSuperAdmin ? 'Ya' : 'Tidak'}
          </p>

          <button
            type="button"
            onClick={refreshUser}
          >
            Perbarui data pengguna
          </button>

          {' '}

          <button
            type="button"
            onClick={logout}
          >
            Logout
          </button>
        </>
      ) : (
        <p>
          Belum ada data pengguna.
        </p>
      )}
    </div>
  );
}