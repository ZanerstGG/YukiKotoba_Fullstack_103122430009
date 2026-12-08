### Nama: Izzan Maula Rifqi 
### NIM: 103122430009
<br>

# ❄️ YukiKotoba

<p align="center">
  <strong>Belajar bahasa Jepang dengan langkah kecil, materi terarah, dan latihan yang menyenangkan.</strong>
</p>

<p align="center">
  <a href="#fitur-utama">Fitur</a> ·
  <a href="#tampilan">Tampilan</a> ·
  <a href="#arsitektur">Arsitektur</a> ·
  <a href="#dokumentasi-api">API</a> ·
  <a href="#menjalankan-proyek">Menjalankan proyek</a> ·
  <a href="#pengujian">Pengujian</a>
</p>

YukiKotoba adalah aplikasi web **fullstack** untuk belajar bahasa Jepang bagi pemula. Pengguna dapat menjelajahi huruf Jepang, kanji dasar, latihan kuis, mengelola daftar kosakata pribadi, dan memantau progres hafalannya.

Proyek ini terdiri dari tiga bagian:

- **Frontend** (`frontend/`): antarmuka web dengan React dan Vite.
- **Backend** (`backend/`): REST API dengan NestJS yang mengikuti pola MVC dan mengelola data **Kosakata**.
- **Database**: PostgreSQL yang diakses backend melalui **Prisma ORM**, sehingga data kosakata tersimpan permanen.

| Informasi | Keterangan |
|---|---|
| Mata kuliah | Perancangan dan Pemrograman Web |
| Tugas | Bab 9: NestJS Dasar + Struktur MVC<br>Bab 10: Implementasi REST API + PostgreSQL + ORM (Prisma) |
| NIM | 103122430009 |

## Fitur Utama

- **Peta level** untuk melihat perjalanan belajar secara bertahap.
- **Materi Hiragana, Katakana, dan Kanji dasar** yang mudah dijelajahi.
- **Kosakata praktis** lengkap dengan romaji, arti, kategori, level JLPT, dan pelafalan.
- **Kelola kosakata lewat backend**: menambah kosakata baru, menandai kosakata yang sudah dihafal, dan menghapus kosakata. Semua perubahan **tersimpan permanen di PostgreSQL**, tetap ada walaupun server di-restart.
- **Progres Belajar**: kartu yang menampilkan persentase hafalan, jumlah kosakata per level JLPT, dan progres per kategori. Datanya diambil dari endpoint statistik dan ikut ter-update setiap kali data kosakata berubah.
- **Pesan error yang jelas** saat data tidak valid, kosakata duplikat, atau server tidak dapat dihubungi.
- **Latihan kuis dan lencana** untuk menjaga motivasi belajar.
- **Mode terang/gelap**, **efek sakura**, dan tampilan **responsif** untuk desktop maupun mobile.

> Pelafalan menggunakan fitur *Speech Synthesis* pada browser. Ketersediaan suara bahasa Jepang dapat berbeda pada setiap perangkat dan browser.

## Tampilan

**Desktop**: halaman Kosakata dengan kartu Progres Belajar.

![Halaman Kosakata dengan kartu Progres Belajar pada tampilan desktop](docs/screenshots/tugas-10/27-tampilan-desktop-progres-belajar.png)

**Mobile** (mode perangkat iPhone 16 Pro Max di DevTools): tata letak menyesuaikan layar sempit.

![Halaman Kosakata dengan kartu Progres Belajar pada tampilan mobile](docs/screenshots/tugas-10/29-tampilan-mobile-progres-belajar.png)

Screenshot lainnya ada di [`docs/screenshots/`](docs/screenshots/) (lihat [Dokumentasi Pengerjaan](#dokumentasi-pengerjaan)).

## Arsitektur

```text
┌──────────────────────┐   HTTP + JSON    ┌────────────────────────┐            ┌──────────────────┐
│  Frontend (React)    │ ───────────────► │  Backend (NestJS)      │   Prisma   │  PostgreSQL      │
│  localhost:5173      │ ◄─────────────── │  localhost:3001        │   Client   │  localhost:5432  │
│                      │                  │                        │            │                  │
│  pages/Kosakata.jsx  │                  │  KosakataController    │            │  yukikotoba_db   │
│  hooks/useKosakata   │                  │        │               │            │   └─ kosakata    │
│  hooks/useStatistik  │                  │  KosakataService       │            │                  │
│  services/kosakataApi│                  │        │               │            │                  │
└──────────────────────┘                  │  PrismaService ────────┼──────────► │                  │
                                          └────────────────────────┘            └──────────────────┘
```

Frontend tidak pernah menyimpan data kosakata sendiri. Semua data diambil dan diubah melalui REST API, lalu backend menyimpannya ke PostgreSQL lewat Prisma.

### Pola MVC pada Backend

| Bagian NestJS | File | Peran | Padanan MVC |
|---|---|---|---|
| Module | `kosakata.module.ts` | Mengelompokkan controller dan service fitur Kosakata | — |
| Controller | `kosakata.controller.ts` | Menerima request HTTP dan menentukan rute | Controller |
| Service | `kosakata.service.ts` | Logika bisnis dan operasi CRUD melalui Prisma Client | Model (logika) |
| Entity | `entities/kosakata.entity.ts`, `entities/statistik-kosakata.entity.ts` | Bentuk data Kosakata dan respons statistik | Model (data) |
| Skema database | `prisma/schema.prisma` | Definisi tabel `kosakata` di PostgreSQL | Model (data) |
| Akses database | `prisma/prisma.service.ts`, `prisma/prisma.module.ts` | Koneksi ke PostgreSQL, disediakan ke seluruh aplikasi | Model (penyimpanan) |
| DTO | `dto/create-kosakata.dto.ts`, `dto/update-kosakata.dto.ts` | Bentuk dan aturan validasi data dari client | — |
| Respons JSON | — | Hasil yang dikirim ke frontend | View |

Controller memanggil Service, dan Service memanggil `PrismaService`, semuanya melalui **dependency injection**. `PrismaModule` ditandai `@Global()` sehingga `PrismaService` dapat dipakai di module mana pun tanpa di-import ulang.

### Penyimpanan Data: PostgreSQL + Prisma

Pada Tugas 9, data kosakata masih disimpan di array dalam memori, sehingga hilang setiap kali server di-restart. Pada Tugas 10, penyimpanan itu diganti dengan PostgreSQL melalui Prisma ORM:

| Sebelum (Tugas 9) | Sesudah (Tugas 10) |
|---|---|
| `private kosakata: Kosakata[] = []` | `prisma.kosakata` (tabel `kosakata` di PostgreSQL) |
| `push()`, `find()`, `filter()` | `create()`, `findUnique()`, `findMany()`, `update()`, `delete()` |
| Cek duplikat manual dengan `some()` | Constraint `@unique` di database (error Prisma `P2002` → `409 Conflict`) |
| Data awal dimuat ulang setiap server menyala | Data awal dimasukkan sekali lewat **seed** (`prisma/seed.ts`) |
| Data hilang saat server di-restart | Data tetap ada (permanen) |

Rute, validasi, dan format respons API **tidak berubah**, sehingga frontend tetap berjalan tanpa penyesuaian. Pada controller, yang berubah hanya tipe kembaliannya menjadi `Promise<...>` karena query ke database bersifat asinkron.

### Data Utama: Kosakata

Tabel `kosakata` dibuat dari model Prisma berikut (`backend/prisma/schema.prisma`):

```prisma
enum JlptLevel {
  N5
  N4
  N3
  N2
  N1
}

model Kosakata {
  id         String    @id @default(uuid()) @db.Uuid
  nihongo    String    @unique @db.VarChar(50)
  romaji     String    @db.VarChar(100)
  arti       String    @db.VarChar(100)
  category   String    @db.VarChar(60)
  tag        String?   @db.VarChar(40)
  level      JlptLevel @default(N5)
  sudahHafal Boolean   @default(false) @map("sudah_hafal")
  createdAt  DateTime  @default(now()) @map("created_at")
  updatedAt  DateTime  @updatedAt @map("updated_at")

  @@map("kosakata")
}
```

| Field (API) | Kolom (database) | Tipe PostgreSQL | Keterangan |
|---|---|---|---|
| `id` | `id` | `UUID` | Dibuat otomatis, primary key |
| `nihongo` | `nihongo` | `VARCHAR(50)` | Tulisan Jepang, **unik** |
| `romaji` | `romaji` | `VARCHAR(100)` | Cara baca dalam huruf Latin |
| `arti` | `arti` | `VARCHAR(100)` | Arti dalam bahasa Indonesia |
| `category` | `category` | `VARCHAR(60)` | Kategori, misalnya "Salam & Sopan Santun" |
| `tag` | `tag` | `VARCHAR(40)`, boleh `NULL` | Keterangan tambahan (opsional) |
| `level` | `level` | enum `JlptLevel` | Level JLPT N5–N1, bawaan `N5` |
| `sudahHafal` | `sudah_hafal` | `BOOLEAN` | Status hafalan, bawaan `false` |
| `createdAt` | `created_at` | `TIMESTAMP(3)` | Waktu dibuat, diisi otomatis |
| `updatedAt` | `updated_at` | `TIMESTAMP(3)` | Waktu terakhir diubah, diisi otomatis |

Riwayat perubahan struktur database tersimpan di `backend/prisma/migrations/`. Data awal berisi 30 kosakata (salam, keluarga, makanan, dan perjalanan) dari `backend/src/kosakata/data/kosakata-awal.ts`, yang dimasukkan dengan `npx prisma db seed`.

## Dokumentasi API

Base URL: `http://localhost:3001`

| Method | Endpoint | Keterangan | Status berhasil |
|---|---|---|---|
| `GET` | `/kosakata` | Mengambil semua kosakata (terbaru di atas) | `200 OK` |
| `GET` | `/kosakata/statistik` | Ringkasan progres hafalan (query lanjutan `count`, `where`, `groupBy`) | `200 OK` |
| `GET` | `/kosakata/:id` | Mengambil satu kosakata berdasarkan id | `200 OK` |
| `POST` | `/kosakata` | Menambah kosakata baru | `201 Created` |
| `PATCH` | `/kosakata/:id` | Mengubah sebagian data kosakata | `200 OK` |
| `DELETE` | `/kosakata/:id` | Menghapus kosakata | `200 OK` |

Contoh body untuk `POST /kosakata`:

```json
{
  "nihongo": "ねこ",
  "romaji": "neko",
  "arti": "Kucing",
  "category": "Hewan",
  "tag": "Peliharaan",
  "level": "N5"
}
```

Contoh body untuk `PATCH /kosakata/:id` (cukup kirim field yang ingin diubah):

```json
{
  "sudahHafal": true
}
```

### Endpoint Statistik

`GET /kosakata/statistik` menjalankan empat query Prisma dalam satu `$transaction`:

| Query Prisma | Hasil |
|---|---|
| `count()` | Jumlah seluruh kosakata |
| `count({ where: { sudahHafal: true } })` | Jumlah kosakata yang sudah dihafal |
| `groupBy({ by: ['level'] })` | Jumlah kosakata per level JLPT |
| `groupBy({ by: ['category', 'sudahHafal'] })` | Jumlah kosakata dan hafalan per kategori |

Contoh respons:

```json
{
  "total": 30,
  "sudahHafal": 5,
  "belumHafal": 25,
  "persentaseHafal": 17,
  "perLevel": [
    { "level": "N5", "total": 30 },
    { "level": "N4", "total": 0 },
    { "level": "N3", "total": 0 },
    { "level": "N2", "total": 0 },
    { "level": "N1", "total": 0 }
  ],
  "perKategori": [
    { "kategori": "Anggota Keluarga (家族)", "total": 6, "sudahHafal": 0 },
    { "kategori": "Salam & Sopan Santun (挨拶)", "total": 10, "sudahHafal": 5 }
  ]
}
```

Endpoint ini dipakai oleh kartu **Progres Belajar** di halaman Kosakata (`frontend/src/components/StatistikKosakata.jsx`).

### Validasi Data

Validasi menggunakan `class-validator` pada DTO dan `ValidationPipe` yang aktif secara global.

| Field | Aturan |
|---|---|
| `nihongo`, `romaji`, `arti`, `category` | Wajib, berupa teks, tidak boleh kosong, dan dibatasi panjangnya (`@IsString`, `@IsNotEmpty`, `@MaxLength`) |
| `tag` | Opsional, berupa teks (`@IsOptional`, `@IsString`, `@MaxLength`) |
| `level` | Opsional, harus salah satu dari N5, N4, N3, N2, N1 (`@IsIn`) |
| `sudahHafal` | Opsional, harus `true` atau `false` (`@IsBoolean`) |

Field di luar daftar di atas (misalnya `id` atau `createdAt`) akan ditolak, sehingga client tidak dapat mengubah data yang dikelola server. Batas panjang teks di DTO sama dengan ukuran `VARCHAR` di database.

### Penanganan Error

| Status | Penyebab | Kapan terjadi |
|---|---|---|
| `404 Not Found` | `NotFoundException` | Kosakata dengan id tersebut tidak ditemukan di database |
| `409 Conflict` | `ConflictException` (dari error Prisma `P2002`) | Tulisan Jepang (`nihongo`) yang sama sudah ada |
| `400 Bad Request` | `ValidationPipe` | Data tidak lolos aturan validasi DTO |
| `400 Bad Request` | `ParseUUIDPipe` | Format id bukan UUID |

Contoh respons error:

```json
{
  "message": "Kosakata \"ねこ\" sudah ada",
  "error": "Conflict",
  "statusCode": 409
}
```

## Teknologi

| Bagian | Teknologi |
|---|---|
| Frontend | [React](https://react.dev/) 19, [Vite](https://vite.dev/) 8, [Bootstrap](https://getbootstrap.com/) 5 dan Bootstrap Icons, Web Speech API |
| Backend | [NestJS](https://nestjs.com/) 12, TypeScript, class-validator, class-transformer |
| Database | [PostgreSQL](https://www.postgresql.org/) 19, [Prisma ORM](https://www.prisma.io/) 7 dengan adapter `@prisma/adapter-pg` |
| Pengujian | [Vitest](https://vitest.dev/), Supertest, ekstensi REST Client |
| Kualitas kode | ESLint (frontend), Oxlint (backend) |

## Menjalankan Proyek

### Prasyarat

- [Node.js](https://nodejs.org/) 22 LTS atau lebih baru (disarankan 24 LTS)
- npm
- [PostgreSQL](https://www.postgresql.org/download/) (beserta pgAdmin untuk melihat isi database)

### 1. Siapkan database

1. Buat database baru bernama `yukikotoba_db` (misalnya lewat pgAdmin: klik kanan **Databases → Create → Database...**).
2. Salin file environment backend, lalu isi password user `postgres` milikmu:

   ```bash
   cd backend
   cp .env.example .env    # di PowerShell: Copy-Item .env.example .env
   ```

   ```env
   DATABASE_URL="postgresql://postgres:PASSWORD_KAMU@localhost:5432/yukikotoba_db?schema=public"
   ```

3. Pasang dependency, buat tabel, buat Prisma Client, lalu isi data awal:

   ```bash
   npm install
   npx prisma migrate dev    # membuat tabel dari folder prisma/migrations
   npx prisma generate       # membuat Prisma Client di src/generated/prisma
   npx prisma db seed        # mengisi 30 kosakata awal
   ```

> File `.env` dan folder `src/generated/prisma` tidak di-commit. `.env` berisi password, sedangkan Prisma Client dapat dibuat ulang kapan saja dengan `npx prisma generate`.

### 2. Jalankan backend

```bash
cd backend
npm run start:dev
```

Backend berjalan di `http://localhost:3001`. Di log akan muncul `PrismaModule dependencies initialized`, yang berarti backend sudah terhubung ke database.

### 3. Jalankan frontend

Buka terminal kedua, lalu jalankan:

```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:5173` di browser, lalu pilih menu **語 Kosakata** untuk mengelola kosakata dan melihat progres belajar.

> Backend, frontend, dan PostgreSQL harus berjalan bersamaan. Karena data disimpan di PostgreSQL, semua perubahan tetap ada walaupun backend di-restart.

### Konfigurasi

| Variabel | Lokasi | Nilai bawaan | Keterangan |
|---|---|---|---|
| `DATABASE_URL` | backend (`.env`) | — (**wajib**) | Alamat koneksi PostgreSQL (lihat `backend/.env.example`) |
| `PORT` | backend (`.env`) | `3001` | Port server backend |
| `FRONTEND_URL` | backend (`.env`) | `http://localhost:5173` | Alamat frontend yang diizinkan oleh CORS |
| `VITE_API_URL` | frontend (`.env`) | `http://localhost:3001` | Alamat backend yang dipanggil frontend (lihat `frontend/.env.example`) |

### Perintah Prisma yang Sering Dipakai

| Perintah | Kegunaan |
|---|---|
| `npx prisma migrate dev --name <nama>` | Membuat dan menjalankan migrasi baru setelah `schema.prisma` diubah |
| `npx prisma generate` | Membuat ulang Prisma Client |
| `npx prisma db seed` | Mengisi data awal (aman dijalankan berulang karena memakai `upsert`) |
| `npx prisma migrate status` | Mengecek apakah database sudah sesuai dengan migrasi |
| `npx prisma studio` | Membuka tampilan tabel di browser untuk melihat dan mengubah data |

## Pengujian

### Backend

```bash
cd backend
npm run lint        # memeriksa kualitas kode
npm test            # unit test Service, Controller, dan DTO (22 test)
npm run test:e2e    # e2e test dengan database PostgreSQL (6 test)
```

- **Unit test** memakai `PrismaService` tiruan (*mock*), sehingga tidak membutuhkan database. Yang diuji adalah apakah Service memanggil Prisma dengan benar, mengubah error `P2002` menjadi `409`, dan menghitung statistik dengan tepat.
- **E2E test** menjalankan aplikasi lengkap dan **membutuhkan PostgreSQL yang aktif** serta `.env` yang sudah diisi. Test memakai kata khusus `てすと` yang dihapus lagi sebelum dan sesudah setiap test, sehingga data asli tidak terganggu.

### Pengujian Manual dengan REST Client

File [`backend/http/kosakata.http`](backend/http/kosakata.http) berisi 10 request untuk menguji semua endpoint, termasuk skenario error dan endpoint statistik. Cara menggunakannya:

1. Pasang ekstensi **REST Client** (Huachao Mao) di VS Code.
2. Jalankan backend dengan `npm run start:dev`.
3. Buka `kosakata.http`, lalu klik **Send Request** di atas setiap request secara berurutan.

Untuk membuktikan data tersimpan permanen: jalankan request POST dan PATCH, restart backend, lalu jalankan request GET berdasarkan id. Datanya masih ada.

### Frontend

```bash
cd frontend
npm run lint        # memeriksa kualitas kode
npm run build       # membuat build produksi
```

## Struktur Proyek

```text
YukiKotoba_JapaneseStudy_103122430009/
├── README.md
├── backend/                      # REST API NestJS
│   ├── http/
│   │   └── kosakata.http         # Pengujian endpoint dengan REST Client
│   ├── prisma/
│   │   ├── migrations/           # Riwayat migrasi database (SQL)
│   │   ├── schema.prisma         # Model Kosakata dan enum JlptLevel
│   │   └── seed.ts               # Pengisian 30 kosakata awal
│   ├── src/
│   │   ├── generated/prisma/     # Prisma Client hasil generate (tidak di-commit)
│   │   ├── kosakata/
│   │   │   ├── data/             # Data awal kosakata (dipakai oleh seed)
│   │   │   ├── dto/              # DTO dan aturan validasi
│   │   │   ├── entities/         # Entity Kosakata dan StatistikKosakata
│   │   │   ├── kosakata.controller.ts
│   │   │   ├── kosakata.module.ts
│   │   │   ├── kosakata.service.ts
│   │   │   └── *.spec.ts         # Unit test
│   │   ├── prisma/
│   │   │   ├── prisma.module.ts  # Module global penyedia PrismaService
│   │   │   └── prisma.service.ts # Koneksi Prisma Client ke PostgreSQL
│   │   ├── app.module.ts         # Module akar
│   │   └── main.ts               # Titik masuk: .env, port, CORS, ValidationPipe
│   ├── test/                     # E2E test
│   ├── .env.example              # Contoh konfigurasi (tanpa password)
│   ├── prisma7.config.ts         # Konfigurasi Prisma (lokasi schema, migrasi, seed)
│   └── package.json
├── docs/
│   ├── daftar-screenshot.md      # Daftar dan judul screenshot pengerjaan tugas
│   ├── images/                   # Gambar untuk README
│   └── screenshots/
│       ├── tugas-09/             # Screenshot Tugas 9 (NestJS + MVC)
│       └── tugas-10/             # Screenshot Tugas 10 (PostgreSQL + Prisma)
└── frontend/                     # Aplikasi React + Vite
    ├── public/                   # Aset publik (favicon, gambar banner)
    ├── src/
    │   ├── components/           # Komponen antarmuka (form, daftar, dan statistik kosakata, dll.)
    │   ├── data/                 # Data materi Hiragana, Katakana, Kanji, kuis, lencana
    │   ├── hooks/                # useKosakata (data kosakata), useStatistik (progres belajar)
    │   ├── pages/                # Halaman materi dan latihan
    │   ├── services/             # kosakataApi: pemanggilan REST API ke backend
    │   ├── utils/                # Utilitas, termasuk pelafalan
    │   └── App.jsx               # Navigasi dan tema aplikasi
    ├── .env.example
    └── package.json
```

## Dokumentasi Pengerjaan

Screenshot setiap tahapan pengerjaan tersimpan di folder [`docs/screenshots/`](docs/screenshots/), dipisah per tugas:

| Tugas | Folder | Isi |
|---|---|---|
| Tugas 9 | [`docs/screenshots/tugas-09/`](docs/screenshots/tugas-09/) | NestJS, MVC, validasi, penanganan error, REST Client, integrasi frontend (33 screenshot) |
| Tugas 10 | [`docs/screenshots/tugas-10/`](docs/screenshots/tugas-10/) | PostgreSQL, Prisma, migrasi, PrismaService, CRUD, data permanen, statistik, tampilan desktop dan mobile (30 screenshot) |

Judul dan urutan setiap screenshot tercantum di [`docs/daftar-screenshot.md`](docs/daftar-screenshot.md).

---

<p align="center">Dibuat untuk menemani langkah pertama belajar bahasa Jepang. がんばりましょう！</p>
