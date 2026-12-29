import { useState } from 'react';
import { aiApi } from '../services/aiApi';

// Mengubah teks bebas menjadi draf kosakata lewat AI.
// Komponen ini TIDAK menyimpan apa pun, hasilnya hanya diserahkan ke form lewat onDraf.
export default function IsiDenganAi({ onDraf }) {
  const [teks, setTeks] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [pesan, setPesan] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsLoading(true);
    setPesan(null);

    try {
      const { dikenali, draf } = await aiApi.buatDraf(teks.trim());
      if (dikenali) {
        onDraf(draf);
      } else {
        setPesan({
          jenis: 'warning',
          isi: 'AI tidak menemukan kosakata Jepang di teks itu. Coba tulis kata dan artinya, atau isi form di bawah sendiri.',
        });
      }
    } catch (err) {
      setPesan({ jenis: 'danger', isi: err.message });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form className="panel-ai p-3 mb-4" onSubmit={handleSubmit}>
      <label className="form-label fw-bold mb-1" htmlFor="teks-ai">
        <i className="bi bi-stars me-2" aria-hidden="true" />
        Isi dengan AI
      </label>
      <p className="small text-body-secondary mb-2" id="bantuan-ai">
        Tulis bebas kata yang ingin ditambahkan, AI akan menyiapkan drafnya untuk Anda periksa.
      </p>
      <div className="d-flex flex-column flex-sm-row gap-2">
        <input
          aria-describedby="bantuan-ai"
          autoComplete="off"
          className="form-control"
          id="teks-ai"
          maxLength={300}
          minLength={2}
          onChange={(event) => setTeks(event.target.value)}
          placeholder="Contoh: taberu artinya makan"
          required
          value={teks}
        />
        <button className="btn btn-ai text-nowrap" disabled={isLoading} type="submit">
          {isLoading && (
            <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
          )}
          {isLoading ? 'Membuat draf...' : 'Buat draf'}
        </button>
      </div>
      {pesan && (
        <div className={`alert alert-${pesan.jenis} py-2 small mt-3 mb-0`} role="alert">
          {pesan.isi}
        </div>
      )}
    </form>
  );
}
