function KotakAngka({ nilai, label, warna }) {
  return (
    <div className="col-4">
      <div className="rounded-4 bg-body-tertiary border py-2 px-1 h-100">
        <div className={`fs-4 fw-bold lh-sm ${warna}`}>{nilai}</div>
        <div className="small text-body-secondary">{label}</div>
      </div>
    </div>
  );
}

function persen(bagian, total) {
  return total === 0 ? 0 : Math.round((bagian / total) * 100);
}

export default function StatistikKosakata({ statistik }) {
  if (!statistik) return null;

  const { total, sudahHafal, belumHafal, persentaseHafal, perLevel, perKategori } =
    statistik;

  return (
    <section className="card glow-card mb-4" aria-labelledby="judul-progres">
      <div className="card-header d-flex justify-content-between align-items-center gap-2 py-3 px-4">
        <h2 id="judul-progres" className="h5 mb-0">
          <i className="bi bi-graph-up-arrow text-danger me-2" aria-hidden="true" />
          Progres Belajar
        </h2>
        <span className="badge bg-success-subtle text-success-emphasis">
          {persentaseHafal}% hafal
        </span>
      </div>

      <div className="card-body p-4">
        <div
          className="progress mb-2"
          style={{ height: '.7rem' }}
          role="progressbar"
          aria-label="Persentase kosakata yang sudah hafal"
          aria-valuenow={persentaseHafal}
          aria-valuemin="0"
          aria-valuemax="100"
        >
          <div className="progress-bar bg-success" style={{ width: `${persentaseHafal}%` }} />
        </div>
        <p className="small text-body-secondary mb-3">
          {sudahHafal} dari {total} kosakata sudah kamu hafal.
        </p>

        <div className="row g-2 text-center mb-3">
          <KotakAngka nilai={total} label="Total" warna="text-body" />
          <KotakAngka nilai={sudahHafal} label="Sudah hafal" warna="text-success" />
          <KotakAngka nilai={belumHafal} label="Belum hafal" warna="text-danger" />
        </div>

        <div className="d-flex flex-wrap align-items-center gap-1 mb-4">
          <span className="small text-body-secondary me-1">Level JLPT:</span>
          {perLevel.map(({ level, total: jumlah }) => (
            <span
              key={level}
              className={`badge border ${
                jumlah > 0
                  ? 'bg-danger-subtle text-danger-emphasis border-danger-subtle'
                  : 'bg-body-tertiary text-body-secondary'
              }`}
            >
              {level} · {jumlah}
            </span>
          ))}
        </div>

        <h3 className="h6 mb-3">Per Kategori</h3>
        {perKategori.length === 0 ? (
          <p className="small text-body-secondary mb-0">Belum ada kosakata.</p>
        ) : (
          <ul className="list-unstyled d-grid gap-3 mb-0">
            {perKategori.map((item) => {
              const persenKategori = persen(item.sudahHafal, item.total);

              return (
                <li key={item.kategori}>
                  <div className="d-flex justify-content-between gap-3 small mb-1">
                    <span className="text-truncate" title={item.kategori}>
                      {item.kategori}
                    </span>
                    <span className="text-body-secondary text-nowrap">
                      {item.sudahHafal}/{item.total}
                    </span>
                  </div>
                  <div
                    className="progress"
                    role="progressbar"
                    aria-label={`Progres kategori ${item.kategori}`}
                    aria-valuenow={persenKategori}
                    aria-valuemin="0"
                    aria-valuemax="100"
                  >
                    <div className="progress-bar bg-success" style={{ width: `${persenKategori}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
