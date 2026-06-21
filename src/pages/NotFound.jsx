import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <main className="not-found-page">
      <div className="not-found-card">
        <span className="not-found-code">
          404
        </span>

        <h1>Halaman tidak ditemukan</h1>

        <p>
          Alamat yang Anda buka tidak tersedia
          atau sudah dipindahkan.
        </p>

        <Link
          to="/"
          className="button button-primary"
        >
          Kembali ke halaman utama
        </Link>
      </div>
    </main>
  );
}