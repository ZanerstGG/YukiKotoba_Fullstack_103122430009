import { useCallback, useEffect, useMemo, useState } from 'react';
import { EVENT_SESI_BERAKHIR } from '../services/apiClient';
import { authApi } from '../services/authApi';
import { ambilToken, ambilUser } from '../services/authStorage';
import { AuthContext } from './AuthContext';

export default function AuthProvider({ children }) {
  // Saat halaman dibuka, pakai data user yang tersimpan (kalau ada token)
  const [user, setUser] = useState(() => (ambilToken() ? ambilUser() : null));
  const [pesanSesi, setPesanSesi] = useState(null);

  // Cek ke backend apakah token yang tersimpan masih berlaku (GET /auth/profil).
  // Jika token kedaluwarsa, apiClient otomatis mengirim event sesi berakhir.
  useEffect(() => {
    if (!ambilToken()) return;
    authApi
      .profil()
      .then(setUser)
      .catch(() => {});
  }, []);

  // Token ditolak server (401) -> keluarkan user dan beri tahu alasannya
  useEffect(() => {
    const tanganiSesiBerakhir = () => {
      setUser(null);
      setPesanSesi('Sesi login sudah berakhir. Silakan masuk kembali.');
    };
    window.addEventListener(EVENT_SESI_BERAKHIR, tanganiSesiBerakhir);
    return () =>
      window.removeEventListener(EVENT_SESI_BERAKHIR, tanganiSesiBerakhir);
  }, []);

  const login = useCallback(async (data) => {
    const hasil = await authApi.login(data);
    setUser(hasil.user);
    setPesanSesi(null);
    return hasil.user;
  }, []);

  // Setelah daftar berhasil, langsung login dengan email & password yang sama
  const register = useCallback(
    async (data) => {
      await authApi.register(data);
      return login({ email: data.email, password: data.password });
    },
    [login],
  );

  const logout = useCallback(() => {
    authApi.logout();
    setUser(null);
  }, []);

  const nilai = useMemo(
    () => ({ user, pesanSesi, login, register, logout }),
    [user, pesanSesi, login, register, logout],
  );

  return <AuthContext.Provider value={nilai}>{children}</AuthContext.Provider>;
}
