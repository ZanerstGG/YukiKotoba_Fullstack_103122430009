import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import KosakataForm from '../components/KosakataForm';
import KosakataList from '../components/KosakataList';
import StatistikKosakata from '../components/StatistikKosakata';
import { useAuth } from '../hooks/useAuth';
import { useKosakata } from '../hooks/useKosakata';
import { useStatistik } from '../hooks/useStatistik';
import { speakJapanese } from '../utils/speech';

export default function Kosakata({ setActiveTab }) {
  const {
    kosakata,
    isLoading,
    error,
    tambahKosakata,
    ubahKosakata,
    hapusKosakata,
  } = useKosakata();
  const { user } = useAuth();
  const { statistik } = useStatistik(isLoading || error ? null : kosakata);
  const [activeWord, setActiveWord] = useState(null);
  const [prosesId, setProsesId] = useState(null);
  const [aksiError, setAksiError] = useState(null);

  const handleSpeak = (nihongo) => {
    setActiveWord(nihongo);
    speakJapanese(nihongo);
    setTimeout(() => setActiveWord(null), 500);
  };

  const jalankanAksi = async (id, aksi) => {
    setProsesId(id);
    setAksiError(null);
    try {
      await aksi();
    } catch (err) {
      setAksiError(err.message);
    } finally {
      setProsesId(null);
    }
  };

  const handleToggleHafal = (item) =>
    jalankanAksi(item.id, () =>
      ubahKosakata(item.id, { sudahHafal: !item.sudahHafal }),
    );

  const handleDelete = (item) => {
    if (!window.confirm(`Hapus kosakata "${item.nihongo}" (${item.arti})?`)) {
      return;
    }
    jalankanAksi(item.id, () => hapusKosakata(item.id));
  };

  return (
    <div className="container-xl py-4">
      <div className="row g-4">
        <main className="col-lg-8">
          <section className="card mb-4 overflow-hidden glow-card border-0 shadow-sm">
            <div className="card-body d-flex justify-content-between align-items-center gap-3 p-4">
              <div>
                <h1 className="h3">Kosakata &amp; Ungkapan (言葉)</h1>
                <p className="text-body-secondary mb-0">
                  Ungkapan praktis dan tata krama esensial yang langsung dapat Anda gunakan saat bertegur sapa, memesan makanan, atau bepergian.
                </p>
              </div>
              <span className="display-3 text-danger serif">語</span>
            </div>
          </section>

          <StatistikKosakata statistik={statistik} />

          {user ? (
            <KosakataForm onAddKosakata={tambahKosakata} />
          ) : (
            <section className="card mb-4 glow-card">
              <div className="card-body p-4 d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3">
                <div>
                  <h2 className="h5 mb-1">
                    <i className="bi bi-lock me-2 text-danger" aria-hidden="true" />
                    Masuk untuk mengelola kosakata
                  </h2>
                  <p className="small text-body-secondary mb-0">
                    Semua orang bisa melihat daftar kosakata. Untuk menambah, menandai hafal,
                    atau menghapus kosakata, silakan masuk terlebih dahulu.
                  </p>
                </div>
                <button
                  type="button"
                  className="btn btn-danger text-nowrap"
                  onClick={() => setActiveTab('masuk')}
                >
                  <i className="bi bi-box-arrow-in-right me-2" aria-hidden="true" />
                  Masuk / Daftar
                </button>
              </div>
            </section>
          )}

          {aksiError && (
            <div className="alert alert-danger d-flex align-items-center gap-2" role="alert">
              <i className="bi bi-exclamation-triangle-fill" aria-hidden="true" />
              <span>{aksiError}</span>
            </div>
          )}

          {isLoading ? (
            <div className="card glow-card">
              <div className="card-body py-5 text-center text-body-secondary">
                <div className="spinner-border text-danger mb-2" role="status" aria-hidden="true" />
                <div>Memuat kosakata dari server...</div>
              </div>
            </div>
          ) : error ? (
            <div className="alert alert-danger d-flex align-items-center gap-2" role="alert">
              <i className="bi bi-exclamation-triangle-fill" aria-hidden="true" />
              <span>{error}</span>
            </div>
          ) : (
            <KosakataList
              activeWord={activeWord}
              items={kosakata}
              onSpeak={handleSpeak}
              onToggleHafal={handleToggleHafal}
              onDelete={handleDelete}
              prosesId={prosesId}
              bisaMengubah={Boolean(user)}
            />
          )}
        </main>

        <Sidebar setActiveTab={setActiveTab} />
      </div>
    </div>
  );
}