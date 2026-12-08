import { useEffect, useState } from 'react';
import { kosakataApi } from '../services/kosakataApi';

// Mengambil statistik dari backend setiap kali daftar kosakata berubah
// (tambah, tandai hafal, atau hapus). Jika `kosakata` masih null, tunggu dulu.
export function useStatistik(kosakata) {
  const [statistik, setStatistik] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (kosakata === null) return;

    let aktif = true;

    kosakataApi
      .getStatistik()
      .then((data) => {
        if (aktif) {
          setStatistik(data);
          setError(null);
        }
      })
      .catch((err) => {
        if (aktif) setError(err.message);
      });

    return () => {
      aktif = false;
    };
  }, [kosakata]);

  return { statistik, error };
}
