import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';

const formKosong = { nama: '', email: '', password: '' };

// Halaman Masuk (login) & Daftar (register)
export default function Masuk({ setActiveTab }) {
  const { login, register, pesanSesi } = useAuth();
  const [mode, setMode] = useState('masuk');
  const [form, setForm] = useState(formKosong);
  const [lihatPassword, setLihatPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const isDaftar = mode === 'daftar';

  const gantiMode = (modeBaru) => {
    setMode(modeBaru);
    setError(null);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((formSekarang) => ({ ...formSekarang, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (isDaftar) {
        await register({
          nama: form.nama.trim(),
          email: form.email.trim(),
          password: form.password,
        });
      } else {
        await login({ email: form.email.trim(), password: form.password });
      }
      setActiveTab('kosakata');
    } catch (err) {
      setError(err.message);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container-xl py-5">
      <div className="row justify-content-center">
        <div className="col-sm-10 col-md-7 col-lg-5">
          <section className="card glow-card border-0 shadow-sm">
            <div className="card-body p-4 p-md-5">
              <div className="text-center mb-4">
                <span className="display-5 text-danger serif" aria-hidden="true">
                  {isDaftar ? '登録' : 'ようこそ'}
                </span>
                <h1 className="h4 mt-2 mb-1">
                  {isDaftar ? 'Buat Akun YukiKotoba' : 'Masuk ke YukiKotoba'}
                </h1>
                <p className="small text-body-secondary mb-0">
                  {isDaftar
                    ? 'Daftar untuk menambah dan mengelola kosakata kamu sendiri.'
                    : 'Masuk untuk menambah, menandai hafal, dan menghapus kosakata.'}
                </p>
              </div>

              <ul className="nav nav-pills nav-fill mb-4 gap-2" role="tablist">
                {[
                  { id: 'masuk', label: 'Masuk', icon: 'bi-box-arrow-in-right' },
                  { id: 'daftar', label: 'Daftar', icon: 'bi-person-plus' },
                ].map((tab) => (
                  <li key={tab.id} className="nav-item" role="presentation">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === tab.id}
                      onClick={() => gantiMode(tab.id)}
                      className={`nav-link rounded-pill w-100 ${
                        mode === tab.id ? 'active bg-danger text-white' : 'text-body border'
                      }`}
                    >
                      <i className={`bi ${tab.icon} me-1`} aria-hidden="true" />
                      {tab.label}
                    </button>
                  </li>
                ))}
              </ul>

              {pesanSesi && !error && (
                <div className="alert alert-warning py-2 small d-flex align-items-center gap-2" role="status">
                  <i className="bi bi-clock-history" aria-hidden="true" />
                  <span>{pesanSesi}</span>
                </div>
              )}

              {error && (
                <div className="alert alert-danger py-2 small d-flex align-items-center gap-2" role="alert">
                  <i className="bi bi-exclamation-circle-fill" aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate={false}>
                {isDaftar && (
                  <div className="mb-3">
                    <label className="form-label" htmlFor="nama">Nama</label>
                    <input
                      className="form-control"
                      id="nama"
                      name="nama"
                      autoComplete="name"
                      maxLength={60}
                      onChange={handleChange}
                      required
                      value={form.nama}
                    />
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label" htmlFor="email">Email</label>
                  <input
                    className="form-control"
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    maxLength={120}
                    onChange={handleChange}
                    required
                    value={form.email}
                  />
                </div>

                <div className="mb-4">
                  <label className="form-label" htmlFor="password">Password</label>
                  <div className="input-group">
                    <input
                      className="form-control"
                      id="password"
                      name="password"
                      type={lihatPassword ? 'text' : 'password'}
                      autoComplete={isDaftar ? 'new-password' : 'current-password'}
                      minLength={isDaftar ? 8 : undefined}
                      maxLength={72}
                      onChange={handleChange}
                      required
                      value={form.password}
                    />
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={() => setLihatPassword((lihat) => !lihat)}
                      aria-label={lihatPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                      title={lihatPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                    >
                      <i className={`bi ${lihatPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
                    </button>
                  </div>
                  {isDaftar && (
                    <div className="form-text">Minimal 8 karakter.</div>
                  )}
                </div>

                <button className="btn btn-danger w-100" disabled={isSubmitting} type="submit">
                  {isSubmitting && (
                    <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />
                  )}
                  {isSubmitting
                    ? 'Memproses...'
                    : isDaftar
                      ? 'Daftar & Masuk'
                      : 'Masuk'}
                </button>
              </form>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
