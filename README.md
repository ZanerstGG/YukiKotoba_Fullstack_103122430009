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
  <a href="#autentikasi-jwt--keamanan-dasar">Auth &amp; Keamanan</a> ·
  <a href="#fitur-ai-isi-otomatis-kosakata">Fitur AI</a> ·
  <a href="#dokumentasi-api">API</a> ·
  <a href="#menjalankan-proyek">Menjalankan proyek</a> ·
  <a href="#deployment">Deployment</a> ·
  <a href="#pengujian">Pengujian</a>
</p>

YukiKotoba adalah aplikasi web **fullstack** untuk belajar bahasa Jepang bagi pemula. Pengguna dapat menjelajahi huruf Jepang, kanji dasar, latihan kuis, mengelola daftar kosakata pribadi, dan memantau progres hafalannya. Untuk mengubah data kosakata, pengguna harus **mendaftar dan masuk (login)** terlebih dahulu.

**Web online:** https://yukikotoba103122430009.vercel.app

Proyek ini terdiri dari tiga bagian:

- **Frontend** (`frontend/`): antarmuka web dengan React dan Vite.
- **Backend** (`backend/`): REST API dengan NestJS yang mengikuti pola MVC, mengelola data **Kosakata**, dan dilindungi **JWT Auth**.
- **Database**: PostgreSQL yang diakses backend melalui **Prisma ORM**, sehingga data kosakata dan akun pengguna tersimpan permanen.

| Informasi | Keterangan |
|---|---|
| Mata kuliah | Perancangan dan Pemrograman Web |
| Tugas | Bab 9: NestJS Dasar + Struktur MVC<br>Bab 10: Implementasi REST API + PostgreSQL + ORM (Prisma)<br>Bab 11: JWT Auth + Keamanan Dasar<br>Pekan 13: Integrasi Layanan AI Berbasis API<br>Pekan 14: Deployment Aplikasi Web Full-Stack |
| NIM | 103122430009 |

## Fitur Utama

- **Peta level** untuk melihat perjalanan belajar secara bertahap.
- **Materi Hiragana, Katakana, dan Kanji dasar** yang mudah dijelajahi.
- **Kosakata praktis** lengkap dengan romaji, arti, kategori, level JLPT, dan pelafalan.
- **Daftar dan masuk (login)** dengan akun sendiri. Password disimpan dalam bentuk **hash bcrypt**, dan setelah login pengguna mendapat **token JWT**.
- **Kelola kosakata lewat backend**: menambah kosakata baru, menandai kosakata yang sudah dihafal, dan menghapus kosakata. Semua perubahan **tersimpan permanen di PostgreSQL**. Melihat kosakata bisa dilakukan siapa saja, sedangkan mengubahnya **wajib login**.
- **Keamanan dasar**: endpoint privat dijaga Guard JWT (tanpa token → `401`), security header dari **helmet**, dan **rate limiting** login (percobaan ke-6 dalam 1 menit → `429`).
- **Isi dengan AI**: pengguna mengetik bebas, misalnya "taberu artinya makan", lalu Gemini menyiapkan **draf** isi form. Data baru tersimpan setelah pengguna memeriksanya dan menekan **Tambah**.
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

**Halaman Masuk / Daftar** (Tugas 11): pengguna masuk dengan email dan password untuk mendapatkan token JWT.

![Halaman Masuk YukiKotoba pada mode gelap](docs/screenshots/tugas-11/07.png)

**Isi dengan AI** (Tugas 13): form terisi draf dari AI, garis putus-putus menandakan data belum tersimpan.

![Form Tambah Kosakata terisi draf dari AI](docs/screenshots/tugas-13/05.png)

Screenshot lainnya ada di [`docs/screenshots/`](docs/screenshots/) (lihat [Dokumentasi Pengerjaan](#dokumentasi-pengerjaan)).

## Arsitektur

```text
┌───────────────────────┐                   ┌──────────────────────────┐            ┌──────────────────┐
│  Frontend (React)     │  HTTP + JSON      │  Backend (NestJS)        │   Prisma   │  PostgreSQL      │
│  localhost:5173       │  Authorization:   │  localhost:3001          │   Client   │  localhost:5432  │
│                       │  Bearer <token>   │                          │            │                  │
│  pages/Masuk.jsx      │ ────────────────► │  helmet (security header)│            │  yukikotoba_db   │
│  pages/Kosakata.jsx   │ ◄──────────────── │  JwtAuthGuard (global)   │            │   ├─ kosakata    │
│  context/AuthProvider │                   │   ├─ AuthController      │            │   └─ users       │
│  hooks/useAuth        │                   │   │   (RateLimitGuard)   │            │                  │
│  hooks/useKosakata    │                   │   │   AuthService        │            │                  │
│  services/apiClient   │                   │   └─ KosakataController  │            │                  │
│  services/authApi     │                   │       KosakataService    │            │                  │
│  services/kosakataApi │                   │             │            │            │                  │
└───────────────────────┘                   │       PrismaService ─────┼──────────► │                  │
                                            └──────────────────────────┘            └──────────────────┘
```

Frontend tidak pernah menyimpan data kosakata sendiri. Semua data diambil dan diubah melalui REST API, lalu backend menyimpannya ke PostgreSQL lewat Prisma. Yang disimpan frontend hanya **token JWT** (di `localStorage`), yang otomatis dilampirkan `apiClient` pada setiap request.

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
| Module, Controller, Service (Auth) | `auth/auth.module.ts`, `auth/auth.controller.ts`, `auth/auth.service.ts` | Register, login, penerbitan JWT, dan profil pengguna | Controller + Model (logika) |
| Guard | `auth/jwt-auth.guard.ts` | Memeriksa token JWT sebelum endpoint privat dijalankan | — |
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

### Data Akun: User (Tugas 11)

Tabel `users` menyimpan akun untuk login. Password **tidak pernah disimpan apa adanya**, hanya hasil hash bcrypt-nya.

```prisma
model User {
  id           String   @id @default(uuid()) @db.Uuid
  nama         String   @db.VarChar(60)
  email        String   @unique @db.VarChar(120)
  passwordHash String   @map("password_hash") @db.VarChar(100)
  createdAt    DateTime @default(now()) @map("created_at")
  updatedAt    DateTime @updatedAt @map("updated_at")

  @@map("users")
}
```

| Field (API) | Kolom (database) | Tipe PostgreSQL | Keterangan |
|---|---|---|---|
| `id` | `id` | `UUID` | Dibuat otomatis, primary key, juga dipakai sebagai `sub` di token JWT |
| `nama` | `nama` | `VARCHAR(60)` | Nama yang ditampilkan di Header ("Halo, ...") |
| `email` | `email` | `VARCHAR(120)` | Dipakai untuk login, **unik**, disimpan dalam huruf kecil |
| — | `password_hash` | `VARCHAR(100)` | Hash bcrypt (`$2b$10$...`), **tidak pernah dikirim ke frontend** |
| `createdAt` | `created_at` | `TIMESTAMP(3)` | Waktu akun dibuat |
| — | `updated_at` | `TIMESTAMP(3)` | Waktu terakhir diubah |

## Autentikasi (JWT) & Keamanan Dasar

Bagian ini ditambahkan pada **Tugas 11**. Ringkasnya: pengguna mendaftar dan masuk, backend menerbitkan **token JWT**, lalu frontend melampirkan token itu pada setiap request ke endpoint privat.

### Alur JWT Auth

```text
 Frontend                                         Backend
 ────────                                         ───────
 1. Daftar   POST /auth/register  ─────────────►  bcrypt.hash(password, 10) → simpan ke tabel users
                                  ◄─────────────  201 + data user (tanpa password)

 2. Masuk    POST /auth/login     ─────────────►  cari user → bcrypt.compare(password, hash)
                                  ◄─────────────  200 + { accessToken, tokenType: "Bearer", user }
    simpan accessToken di localStorage

 3. Request ke endpoint privat
    PATCH /kosakata/:id
    Authorization: Bearer <token> ────────────►  JwtAuthGuard: jwtService.verifyAsync(token)
                                                   ├─ valid   → lanjut ke controller → 200
                                  ◄─────────────   └─ tidak ada / palsu / kedaluwarsa → 401

 4. Keluar   hapus token dari localStorage (JWT bersifat stateless, server tidak menyimpan sesi)
```

### Endpoint Publik dan Privat

`JwtAuthGuard` dipasang **global** (`APP_GUARD`), sehingga semua endpoint otomatis **privat**. Endpoint yang boleh diakses tanpa login ditandai dengan decorator `@Public()`.

| Endpoint | Akses | Alasan |
|---|---|---|
| `POST /auth/register`, `POST /auth/login` | 🌐 Publik | Pengguna belum punya token |
| `GET /`, `GET /kosakata`, `GET /kosakata/:id`, `GET /kosakata/statistik` | 🌐 Publik | Siapa saja boleh melihat dan belajar |
| `POST /kosakata`, `PATCH /kosakata/:id`, `DELETE /kosakata/:id` | 🔒 Privat | Mengubah data wajib login |
| `GET /auth/profil` | 🔒 Privat | Data akun yang sedang login |
| `POST /ai/draf-kosakata` | 🔒 Privat | Memakai kuota API key Gemini |

### Fitur Keamanan

| Fitur | Cara kerja | Lokasi kode |
|---|---|---|
| **Hash password (bcrypt)** | Saat register, password di-hash dengan `bcrypt.hash(password, 10)`. Saat login, `bcrypt.compare()` mencocokkan password dengan hash. Hash yang sama tidak bisa dikembalikan menjadi password asli, dan setiap hash memakai *salt* acak | `backend/src/auth/auth.service.ts` |
| **Penerbitan JWT** | Login berhasil → `jwtService.signAsync({ sub, email, nama })` menghasilkan `accessToken` yang ditandatangani dengan `JWT_SECRET` dan berlaku 1 jam (`JWT_EXPIRES_IN`) | `backend/src/auth/auth.service.ts`, `auth.module.ts` |
| **Guard endpoint privat** | Mengambil token dari header `Authorization: Bearer ...`, lalu memverifikasinya. Tanpa token, token palsu, atau token kedaluwarsa → `401 Unauthorized` | `backend/src/auth/jwt-auth.guard.ts`, `public.decorator.ts` |
| **Security header (helmet)** | Menambahkan `Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Strict-Transport-Security`, dan lainnya, serta menghapus `X-Powered-By: Express` | `backend/src/app.setup.ts` |
| **Rate limiting login** | Maksimal 5 percobaan login per menit per IP. Percobaan ke-6 → `429 Too Many Requests` dengan header `Retry-After` (mencegah *brute force*). Register dibatasi 10 per menit | `backend/src/auth/rate-limit.config.ts`, `auth.controller.ts` |
| **Pesan error login yang sama** | "Email tidak terdaftar" dan "password salah" sama-sama dibalas *"Email atau password salah"*, supaya penyerang tidak bisa menebak email mana yang terdaftar | `backend/src/auth/auth.service.ts` |
| **Header Authorization otomatis** | Semua request frontend lewat `apiClient`, yang melampirkan `Authorization: Bearer <token>` jika pengguna sudah login. Jika server membalas `401`, token dihapus dan pengguna otomatis keluar | `frontend/src/services/apiClient.js`, `context/AuthProvider.jsx` |

### Mitigasi Ancaman

| Ancaman | Mitigasi di YukiKotoba |
|---|---|
| **SQL Injection** | Semua akses database lewat **Prisma Client** (`findUnique`, `create`, `update`, dan seterusnya). Prisma mengirim input pengguna sebagai **parameter terpisah** dari perintah SQL (*parameterized query*), sehingga input seperti `' OR '1'='1` hanya dianggap teks biasa. Proyek ini tidak memakai `$queryRawUnsafe` atau SQL yang dirangkai dari string. Selain itu, `ValidationPipe` dengan `whitelist` dan `forbidNonWhitelisted` menolak field yang tidak dikenal |
| **XSS** | React otomatis **meng-escape** teks yang ditampilkan (tidak ada `dangerouslySetInnerHTML`), jadi teks seperti `<script>` di kosakata hanya muncul sebagai tulisan. Backend juga memasang **Content-Security-Policy** melalui helmet. Ini penting karena token disimpan di `localStorage` |
| **CSRF** | Token dikirim lewat **header `Authorization`**, bukan cookie, sehingga browser tidak melampirkannya otomatis ke request dari situs lain. CORS juga hanya mengizinkan origin frontend (`FRONTEND_URL`) |

## Fitur AI: Isi Otomatis Kosakata

Bagian ini ditambahkan pada **Tugas 13**. AI mengubah teks bebas menjadi data terstruktur untuk mengisi form Tambah Kosakata. Rancangan lengkapnya (trust boundary, penyimpanan API key, aturan `normalize()`) ada di [`docs/desain-fitur-ai.md`](docs/desain-fitur-ai.md).

![Diagram arsitektur fitur AI](docs/images/arsitektur-ai.png)

| Pengaman | Cara kerja | Lokasi kode |
|---|---|---|
| **API key di backend** | `GEMINI_API_KEY` hanya ada di `backend/.env` dan disamarkan jika muncul di log | `backend/src/ai/ai.service.ts` |
| **Wajib login dan dibatasi** | `JwtAuthGuard` global, maksimal 10 permintaan per menit per IP | `backend/src/ai/ai.controller.ts` |
| **Validasi input** | Teks 2 sampai 300 karakter sebelum dikirim ke model | `backend/src/ai/dto/draf-kosakata.dto.ts` |
| **Normalisasi output** | Setiap field diperiksa ulang. Tanpa huruf Jepang, hasilnya draf kosong dengan `dikenali: false` | `backend/src/ai/normalize.ts` |
| **Human-in-the-loop** | Hasil AI hanya mengisi form. `AiService` tidak memakai `PrismaService`, jadi tidak bisa menyimpan data | `frontend/src/components/KosakataForm.jsx` |
| **Model cadangan** | `gemini-3.5-flash-lite` dipakai lebih dulu. Kalau gagal, pindah ke `gemini-4-hydrogen` (batas waktu 15 detik per model) | `backend/src/ai/ai.service.ts` |

## Dokumentasi API

Base URL: `http://localhost:3001`. Endpoint bertanda 🔒 wajib menyertakan header `Authorization: Bearer <accessToken>`.

| Method | Endpoint | Keterangan | Status berhasil |
|---|---|---|---|
| `POST` | `/auth/register` | Mendaftar akun baru | `201 Created` |
| `POST` | `/auth/login` | Masuk dan mendapatkan `accessToken` (dibatasi 5x per menit) | `200 OK` |
| `GET` 🔒 | `/auth/profil` | Data akun yang sedang login | `200 OK` |
| `GET` | `/kosakata` | Mengambil semua kosakata (terbaru di atas) | `200 OK` |
| `GET` | `/kosakata/statistik` | Ringkasan progres hafalan (query lanjutan `count`, `where`, `groupBy`) | `200 OK` |
| `GET` | `/kosakata/:id` | Mengambil satu kosakata berdasarkan id | `200 OK` |
| `POST` 🔒 | `/kosakata` | Menambah kosakata baru | `201 Created` |
| `PATCH` 🔒 | `/kosakata/:id` | Mengubah sebagian data kosakata | `200 OK` |
| `DELETE` 🔒 | `/kosakata/:id` | Menghapus kosakata | `200 OK` |
| `POST` 🔒 | `/ai/draf-kosakata` | Mengubah teks bebas menjadi draf kosakata, tidak menyimpan data (dibatasi 10x per menit) | `200 OK` |

Contoh body untuk `POST /auth/register` (untuk `POST /auth/login` cukup `email` dan `password`):

```json
{
  "nama": "Izzan",
  "email": "izzan@yukikotoba.test",
  "password": "rahasia123"
}
```

Contoh respons `POST /auth/login`:

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "Bearer",
  "expiresIn": "1h",
  "user": {
    "id": "8e0f3516-8116-4ca0-9736-e46c33d05b0c",
    "nama": "Izzan",
    "email": "izzan@yukikotoba.test",
    "createdAt": "2026-12-15T04:49:37.499Z"
  }
}
```

Contoh body untuk `POST /kosakata` (🔒 wajib token):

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

Contoh body dan respons `POST /ai/draf-kosakata` (🔒 wajib token):

```json
{ "teks": "taberu artinya makan, kata kerja sehari-hari" }
```

```json
{
  "dikenali": true,
  "draf": {
    "nihongo": "食べる",
    "romaji": "taberu",
    "arti": "makan",
    "category": "Makanan & Minuman (食べ物と飲み物)",
    "tag": "Kata kerja",
    "level": "N5"
  }
}
```

### Validasi Data

Validasi menggunakan `class-validator` pada DTO dan `ValidationPipe` yang aktif secara global.

| Field | Aturan |
|---|---|
| `nihongo`, `romaji`, `arti`, `category` | Wajib, berupa teks, tidak boleh kosong, dan dibatasi panjangnya (`@IsString`, `@IsNotEmpty`, `@MaxLength`) |
| `tag` | Opsional, berupa teks (`@IsOptional`, `@IsString`, `@MaxLength`) |
| `level` | Opsional, harus salah satu dari N5, N4, N3, N2, N1 (`@IsIn`) |
| `sudahHafal` | Opsional, harus `true` atau `false` (`@IsBoolean`) |
| `nama` (register) | Wajib, teks, maksimal 60 karakter |
| `email` (register & login) | Wajib, format email (`@IsEmail`). Spasi dibuang dan diubah ke huruf kecil sebelum diproses |
| `password` | Register: 8–72 karakter (bcrypt hanya membaca 72 byte pertama). Login: wajib diisi |
| `teks` (AI) | Wajib, 2 sampai 300 karakter |

Field di luar daftar di atas (misalnya `id` atau `createdAt`) akan ditolak, sehingga client tidak dapat mengubah data yang dikelola server. Batas panjang teks di DTO sama dengan ukuran `VARCHAR` di database.

### Penanganan Error

| Status | Penyebab | Kapan terjadi |
|---|---|---|
| `404 Not Found` | `NotFoundException` | Kosakata dengan id tersebut tidak ditemukan di database |
| `409 Conflict` | `ConflictException` (dari error Prisma `P2002`) | Tulisan Jepang (`nihongo`) yang sama sudah ada |
| `400 Bad Request` | `ValidationPipe` | Data tidak lolos aturan validasi DTO |
| `400 Bad Request` | `ParseUUIDPipe` | Format id bukan UUID |
| `401 Unauthorized` | `JwtAuthGuard` | Endpoint privat diakses tanpa token, dengan token palsu, atau dengan token kedaluwarsa |
| `401 Unauthorized` | `UnauthorizedException` (AuthService) | Email atau password salah saat login |
| `409 Conflict` | `ConflictException` (dari error Prisma `P2002`) | Email sudah terdaftar saat register |
| `429 Too Many Requests` | `RateLimitGuard` | Lebih dari 5 percobaan login, atau lebih dari 10 permintaan AI, dalam 1 menit dari IP yang sama |
| `503 Service Unavailable` | `ServiceUnavailableException` (AiService) | API key Gemini kosong atau ditolak, kuota habis, atau Gemini sedang bermasalah. Form tetap bisa diisi manual |

Contoh respons error:

```json
{
  "message": "Kosakata \"ねこ\" sudah ada",
  "error": "Conflict",
  "statusCode": 409
}
```

Contoh respons saat endpoint privat diakses tanpa token:

```json
{
  "message": "Token tidak ditemukan. Silakan login terlebih dahulu",
  "error": "Unauthorized",
  "statusCode": 401
}
```

## Teknologi

| Bagian | Teknologi |
|---|---|
| Frontend | [React](https://react.dev/) 19, [Vite](https://vite.dev/) 8, [Bootstrap](https://getbootstrap.com/) 5 dan Bootstrap Icons, Web Speech API |
| Backend | [NestJS](https://nestjs.com/) 12, TypeScript, class-validator, class-transformer |
| Autentikasi & keamanan | `@nestjs/jwt` (JWT), `bcrypt` (hash password), `helmet` (security header), guard sendiri (rate limiting) |
| AI | [Google Gemini](https://ai.google.dev/) lewat `@google/genai` |
| Database | [PostgreSQL](https://www.postgresql.org/) 19, [Prisma ORM](https://www.prisma.io/) 7 dengan adapter `@prisma/adapter-pg` |
| Pengujian | [Vitest](https://vitest.dev/), Supertest, React Testing Library, jsdom, ekstensi REST Client |
| Kualitas kode | ESLint (frontend), Oxlint (backend) |

## Menjalankan Proyek

### Prasyarat

- [Node.js](https://nodejs.org/) 22 LTS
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
   JWT_SECRET="teks_acak_yang_panjang"
   JWT_EXPIRES_IN="1h"
   GEMINI_API_KEY="api_key_dari_google_ai_studio"
   ```

   API key Gemini dibuat di [Google AI Studio](https://aistudio.google.com/apikey). Tanpa API key, aplikasi tetap berjalan dan hanya fitur AI yang tidak aktif.

   Isi `JWT_SECRET` dengan teks acak. Cara membuatnya:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

3. Pasang dependency, buat tabel, buat Prisma Client, lalu isi data awal:

   ```bash
   npm install
   npx prisma migrate dev    # membuat tabel kosakata dan users dari folder prisma/migrations
   npx prisma generate       # membuat Prisma Client di src/generated/prisma
   npx prisma db seed        # mengisi 30 kosakata awal
   ```

> File `.env` dan folder `src/generated/prisma` tidak di-commit. `.env` berisi password database, `JWT_SECRET`, dan API key Gemini, sedangkan Prisma Client dapat dibuat ulang kapan saja dengan `npx prisma generate`.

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

Buka `http://localhost:5173` di browser. Klik **Masuk** di pojok kanan atas, lalu buka tab **Daftar** untuk membuat akun. Setelah masuk, pilih menu **語 Kosakata** untuk mengelola kosakata dan melihat progres belajar.

> Backend, frontend, dan PostgreSQL harus berjalan bersamaan. Karena data disimpan di PostgreSQL, semua perubahan tetap ada walaupun backend di-restart.

### Konfigurasi

| Variabel | Lokasi | Nilai bawaan | Keterangan |
|---|---|---|---|
| `DATABASE_URL` | backend (`.env`) | — (**wajib**) | Alamat koneksi PostgreSQL (lihat `backend/.env.example`) |
| `PORT` | backend (`.env`) | `3001` | Port server backend |
| `FRONTEND_URL` | backend (`.env`) | `http://localhost:5173` | Alamat frontend yang diizinkan oleh CORS |
| `JWT_SECRET` | backend (`.env`) | — (**wajib**) | Kunci rahasia untuk menandatangani token JWT. Server tidak mau berjalan jika kosong |
| `JWT_EXPIRES_IN` | backend (`.env`) | `1h` | Masa berlaku token (contoh: `15m`, `1h`, `1d`) |
| `GEMINI_API_KEY` | backend (`.env`) | — | API key Gemini untuk fitur Isi dengan AI |
| `GEMINI_MODEL` | backend (`.env`) | `gemini-3.5-flash-lite` | Model Gemini yang dipakai lebih dulu |
| `VITE_API_URL` | frontend (`.env`) | `http://localhost:3001` | Alamat backend yang dipanggil frontend (lihat `frontend/.env.example`) |

## Deployment

Bagian ini ditambahkan pada **Tugas 14**.

| Bagian | Layanan | Alamat |
|---|---|---|
| Frontend | Vercel (Root Directory `frontend`) | https://yukikotoba103122430009.vercel.app |
| Backend | Vercel (Root Directory `backend`) | https://yuki-kotoba-fullstack-103122430009.vercel.app/kosakata |
| Database | Neon (PostgreSQL) | - |

Setiap push ke branch `main` otomatis men-deploy ulang frontend dan backend. Migrasi database dijalankan saat build dengan `prisma migrate deploy` (lihat `backend/vercel.json`).

| Variabel production | Lokasi | Keterangan |
|---|---|---|
| `DATABASE_URL` | backend | Alamat Neon dengan `-pooler`, dipakai aplikasi |
| `DIRECT_URL` | backend | Alamat Neon tanpa `-pooler`, dipakai migrasi |
| `JWT_SECRET`, `JWT_EXPIRES_IN` | backend | `JWT_SECRET` harus beda dari yang di laptop |
| `GEMINI_API_KEY` | backend | API key fitur AI |
| `FRONTEND_URL` | backend | Alamat frontend untuk CORS, harus sama persis |
| `TRUST_PROXY_HOPS` | backend | `1`, supaya rate limit membaca IP pengunjung yang benar |
| `VITE_API_URL` | frontend | Alamat backend, tanpa `/` di akhir |

Di production, backend menolak menyala kalau `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_URL`, atau `GEMINI_API_KEY` kosong (`backend/src/config/env.ts`). Nilai yang diubah di Vercel baru berlaku setelah redeploy.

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
npm test            # unit test Service, Controller, DTO, Guard, AI, konfigurasi, dan rate limit (85 test)
npm run test:e2e    # e2e test dengan database PostgreSQL (23 test)
```

- **Unit test** memakai `PrismaService` tiruan (*mock*), sehingga tidak membutuhkan database. Yang diuji adalah apakah Service memanggil Prisma dengan benar, mengubah error `P2002` menjadi `409`, dan menghitung statistik dengan tepat.
- **E2E test** menjalankan aplikasi lengkap dan **membutuhkan PostgreSQL yang aktif** serta `.env` yang sudah diisi (termasuk `JWT_SECRET`). Test memakai kata khusus `てすと` dan akun khusus `uji-e2e@yukikotoba.test` yang dihapus lagi sebelum dan sesudah setiap test, sehingga data asli tidak terganggu. Aplikasi di e2e test memakai `setupAplikasi()` yang sama dengan `main.ts`, sehingga helmet ikut teruji.
- Pengujian Tugas 11 mencakup: password tersimpan sebagai hash bcrypt, login menghasilkan JWT yang valid, Guard menolak request tanpa token, token palsu, dan token kedaluwarsa (`401`), security header helmet terpasang, serta login ke-6 dalam 1 menit ditolak (`429`).
- Pengujian Tugas 13 mencakup: `normalize()` untuk balasan yang tidak valid (termasuk "HACKED"), pesan error saat API key ditolak atau kuota habis, perpindahan ke model cadangan, serta draf yang tidak tersimpan ke database. SDK Gemini diganti tiruan, jadi test tidak memakai kuota.

### Pengujian Manual dengan REST Client

Ada tiga file request di folder `backend/http/`:

- [`auth.http`](backend/http/auth.http): 12 request untuk register, login, akses endpoint privat dengan dan tanpa token, cek security header, dan uji rate limiting (`429`).
- [`kosakata.http`](backend/http/kosakata.http): request untuk semua endpoint kosakata, termasuk skenario error dan endpoint statistik. Request `### 0` (login) dijalankan lebih dulu, lalu token-nya otomatis dipakai oleh request POST, PATCH, dan DELETE.
- [`ai.http`](backend/http/ai.http): request untuk fitur AI, termasuk percobaan prompt injection.

Cara menggunakannya:

1. Pasang ekstensi **REST Client** (Huachao Mao) di VS Code.
2. Jalankan backend dengan `npm run start:dev`.
3. Buka `auth.http`, jalankan request nomor 1 (register) dan 4 (login), lalu klik **Send Request** pada request lain secara berurutan.

Untuk membuktikan data tersimpan permanen: jalankan request POST dan PATCH, restart backend, lalu jalankan request GET berdasarkan id. Datanya masih ada.

### Frontend

```bash
cd frontend
npm test            # unit test service dan komponen (20 test)
npm run lint        # memeriksa kualitas kode
npm run build       # membuat build produksi
```

Unit test frontend menguji `apiClient` (header `Authorization` hanya dikirim jika sudah login, sesi dihapus saat `401`), `authApi` (token disimpan saat login berhasil), `AuthProvider` (cek token ke `/auth/profil`, keluar otomatis saat sesi berakhir), halaman Masuk (login, login gagal, daftar lalu masuk otomatis), dan form kosakata (draf AI tidak tersimpan sebelum tombol Tambah ditekan). Request ke backend diganti dengan `fetch` tiruan, jadi tidak membutuhkan backend.

## Struktur Proyek

```text
YukiKotoba_JapaneseStudy_103122430009/
├── README.md
├── backend/                      # REST API NestJS
│   ├── http/
│   │   ├── ai.http               # Pengujian fitur AI
│   │   ├── auth.http             # Pengujian register, login, token, helmet, rate limit
│   │   └── kosakata.http         # Pengujian endpoint kosakata dengan REST Client
│   ├── prisma/
│   │   ├── migrations/           # Riwayat migrasi database (SQL)
│   │   ├── schema.prisma         # Model Kosakata, User, dan enum JlptLevel
│   │   └── seed.ts               # Pengisian 30 kosakata awal
│   ├── src/
│   │   ├── ai/                   # Fitur AI (Tugas 13)
│   │   │   ├── dto/              # DrafKosakataDto
│   │   │   ├── entities/         # DrafKosakata, HasilDraf, daftar kategori
│   │   │   ├── ai.controller.ts  # /ai/draf-kosakata
│   │   │   ├── ai.module.ts
│   │   │   ├── ai.service.ts     # Memanggil Gemini dan menangani kegagalan
│   │   │   └── normalize.ts      # Memeriksa ulang setiap field jawaban AI
│   │   ├── common/               # RateLimitGuard dan @BatasPermintaan()
│   │   ├── config/               # Pembacaan dan pengecekan environment variable
│   │   ├── auth/                 # JWT Auth (Tugas 11)
│   │   │   ├── dto/              # RegisterDto, LoginDto
│   │   │   ├── entities/         # UserPublik, JwtPayload, LoginResponse
│   │   │   ├── auth.controller.ts   # /auth/register, /auth/login, /auth/profil
│   │   │   ├── auth.module.ts    # JwtModule, Guard global
│   │   │   ├── auth.service.ts   # bcrypt hash/compare dan penerbitan JWT
│   │   │   ├── jwt-auth.guard.ts # Pemeriksa token Bearer (401 jika tidak valid)
│   │   │   ├── public.decorator.ts     # @Public() untuk endpoint tanpa login
│   │   │   ├── user-aktif.decorator.ts # @UserAktif() untuk mengambil isi token
│   │   │   └── rate-limit.config.ts    # Batas percobaan login dan register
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
│   │   ├── app.setup.ts          # helmet, CORS, ValidationPipe (dipakai main.ts dan e2e test)
│   │   └── main.ts               # Titik masuk: .env, port, setupAplikasi()
│   ├── test/                     # E2E test
│   ├── .env.example              # Contoh konfigurasi (tanpa password dan JWT_SECRET asli)
│   ├── prisma7.config.ts         # Konfigurasi Prisma (lokasi schema, migrasi, seed)
│   └── package.json
├── docs/
│   ├── desain-fitur-ai.md        # Rancangan fitur AI (Tugas 13)
│   ├── daftar-screenshot.md      # Daftar dan judul screenshot pengerjaan tugas
│   ├── images/                   # Gambar untuk README
│   └── screenshots/
│       ├── tugas-09/             # Screenshot Tugas 9 (NestJS + MVC)
│       ├── tugas-10/             # Screenshot Tugas 10 (PostgreSQL + Prisma)
│       ├── tugas-11/             # Screenshot Tugas 11 (JWT Auth + Keamanan Dasar)
│       ├── tugas-13/             # Screenshot Tugas 13 (Integrasi AI)
│       └── tugas-14/             # Screenshot Tugas 14 (Deployment)
└── frontend/                     # Aplikasi React + Vite
    ├── public/                   # Aset publik (favicon, gambar banner)
    ├── src/
    │   ├── components/           # Komponen antarmuka (Header, form, daftar, dan statistik kosakata, dll.)
    │   ├── context/              # AuthContext dan AuthProvider (status login)
    │   ├── data/                 # Data materi Hiragana, Katakana, Kanji, kuis, lencana
    │   ├── hooks/                # useAuth (status login), useKosakata, useStatistik
    │   ├── pages/                # Halaman materi, latihan, dan Masuk/Daftar
    │   ├── services/             # apiClient (header Authorization), authApi, authStorage, kosakataApi, aiApi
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
| Tugas 11 | [`docs/screenshots/tugas-11/`](docs/screenshots/tugas-11/) | Respons 401 tanpa token, security header helmet, rate limiting 429, respons login berisi `accessToken`, header `Authorization: Bearer`, tabel `users` dengan password ter-hash, halaman Masuk (8 screenshot) |
| Tugas 13 | [`docs/screenshots/tugas-13/`](docs/screenshots/tugas-13/) | Draf dari AI, respons 401, percobaan prompt injection, API key dirusak, draf di form, data tersimpan (6 screenshot) |
| Tugas 14 | [`docs/screenshots/tugas-14/`](docs/screenshots/tugas-14/) | Fitur AI di domain publik, tab Network tanpa CORS error, CORS error sebelum diperbaiki (3 screenshot) |

Judul dan urutan setiap screenshot tercantum di [`docs/daftar-screenshot.md`](docs/daftar-screenshot.md).

Versi akhir setiap tugas juga ditandai dengan **git tag** (misalnya `tugas-10`), sehingga kondisi kode pada tugas sebelumnya tetap bisa dilihat di tab **Tags** GitHub.

---

<p align="center">Dibuat untuk menemani langkah pertama belajar bahasa Jepang. がんばりましょう！</p>
