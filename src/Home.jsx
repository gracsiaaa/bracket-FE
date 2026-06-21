import { useEffect, useState } from 'react';
import api, { getApiError } from './api/client';

function Home() {
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchTournaments() {
      try {
        const response = await api.get('/tournaments');

        console.log('Data dari Laravel:', response.data);

        setTournaments(response.data.data ?? response.data);
      } catch (err) {
        console.error('Gagal mengambil API:', err);

        setError(
          getApiError(err, 'React belum berhasil terhubung ke Laravel.'),
        );
      } finally {
        setLoading(false);
      }
    }

    fetchTournaments();
  }, []);

  if (loading) {
    return <h2>Sedang mengambil data dari Laravel...</h2>;
  }

  if (error) {
    return (
      <div>
        <h2>Terjadi kesalahan</h2>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div>
      <h1>Daftar Tournament</h1>

      {tournaments.length === 0 ? (
        <p>API Laravel terhubung, tetapi data tournament masih kosong.</p>
      ) : (
        tournaments.map((tournament) => (
          <div key={tournament.id}>
            <h2>
              {tournament.name ??
                tournament.title ??
                `Tournament ${tournament.id}`}
            </h2>
          </div>
        ))
      )}
    </div>
  );
}

export default Home;