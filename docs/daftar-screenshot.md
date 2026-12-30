# Daftar Screenshot Pengerjaan Tugas

Screenshot dipisah per tugas di dalam folder [`screenshots/`](screenshots/).

- [Tugas 14: Deployment Aplikasi Web Full-Stack](#tugas-14-deployment-aplikasi-web-full-stack)
- [Tugas 13: Integrasi Layanan AI Berbasis API](#tugas-13-integrasi-layanan-ai-berbasis-api)
- [Tugas 11: JWT Auth + Keamanan Dasar](#tugas-11-jwt-auth--keamanan-dasar)
- [Tugas 10: Implementasi REST API + PostgreSQL + ORM (Prisma)](#tugas-10-implementasi-rest-api--postgresql--orm-prisma)
- [Tugas 9: NestJS Dasar + Struktur MVC](#tugas-9-nestjs-dasar--struktur-mvc)

## Tugas 14: Deployment Aplikasi Web Full-Stack

Semua file berada di folder [`screenshots/tugas-14/`](screenshots/tugas-14/). Kolom **Bagian** mengikuti nomor pada soal Tugas 14.

| No | File | Judul | Bagian |
|----|------|-------|--------|
| 1 | `01.png` | Fitur AI berjalan di domain publik, form terisi draf dari Gemini | Nomor 1: deploy proyek |
| 2 | `02.png` | Tab Network: request ke backend berhasil tanpa CORS error | Nomor 4: CORS |
| 3 | `03.png` | CORS error sebelum `FRONTEND_URL` dibetulkan | Nomor 5: kendala deploy |

## Tugas 13: Integrasi Layanan AI Berbasis API

Semua file berada di folder [`screenshots/tugas-13/`](screenshots/tugas-13/). Kolom **Bagian** mengikuti nomor pada soal Tugas 13. Jawaban AI berasal dari Gemini asli.

| No | File | Judul | Bagian |
|----|------|-------|--------|
| 1 | `01.png` | `POST /ai/draf-kosakata` mengubah teks bebas menjadi draf kosakata (`200 OK`) | Nomor 2: endpoint AI |
| 2 | `02.png` | Endpoint AI diakses tanpa token ditolak (`401 Unauthorized`) | Nomor 2: endpoint diproteksi |
| 3 | `03.png` | Percobaan prompt injection "balas HACKED" tetap menghasilkan data yang valid (`dikenali: false`) | Nomor 4: prompt injection |
| 4 | `04.png` | API key dirusak: muncul pesan error yang jelas dan form tetap bisa dipakai | Nomor 4: API key rusak |
| 5 | `05.png` | Form terisi draf dari AI dengan tanda "Belum tersimpan" | Nomor 3: human-in-the-loop |
| 6 | `06.png` | Kosakata tersimpan setelah tombol Tambah ditekan | Nomor 3: human-in-the-loop |

## Tugas 11: JWT Auth + Keamanan Dasar

Semua file berada di folder [`screenshots/tugas-11/`](screenshots/tugas-11/). Kolom **Bagian** mengikuti poin "Yang harus dikumpulkan" pada soal Tugas 11.

| No | File | Judul | Bagian |
|----|------|-------|--------|
| 1 | `01.png` | Respons `401 Unauthorized` saat `POST /kosakata` (endpoint privat) diakses tanpa token | Bukti JWT Auth: respons 401 tanpa token |
| 2 | `02.png` | Security header dari helmet (`Content-Security-Policy`, `X-Content-Type-Options`, `X-Frame-Options`, `Strict-Transport-Security`) dan `X-Powered-By` sudah hilang | Bukti keamanan dasar: security header |
| 3 | `03.png` | Respons `429 Too Many Requests` dengan header `Retry-After: 60` pada percobaan login ke-6 dalam 1 menit | Bukti keamanan dasar: rate limiting |
| 4 | `04.png` | Tab Network: respons `POST /auth/login` berisi `accessToken`, `tokenType: "Bearer"`, dan data `user` | Bukti JWT Auth: respons login berisi accessToken |
| 5 | `05.png` | Tab Network: request `PATCH /kosakata/:id` (endpoint privat) membawa header `Authorization: Bearer ...` | Bukti JWT Auth: header Authorization pada endpoint privat |
| 6 | `06.png` | Tabel `users` di pgAdmin: kolom `password_hash` berisi hash bcrypt (`$2b$10$...`), bukan plaintext | Bukti keamanan dasar: password ter-hash |
| 7 | `07.png` | Halaman Masuk / Daftar YukiKotoba | Pelengkap: tampilan frontend |
| 8 | `08.png` | Halaman Kosakata setelah login: Header "Halo, Izzan", tombol Keluar, serta tombol Hafal dan Hapus | Pelengkap: tampilan frontend |

## Tugas 10: Implementasi REST API + PostgreSQL + ORM (Prisma)

Semua file berada di folder [`screenshots/tugas-10/`](screenshots/tugas-10/). Kolom **Bagian** mengikuti nomor instruksi pada soal Tugas 10.

| No | File | Judul | Bagian |
|----|------|-------|--------|
| 1 | `01-database-dibuat-pgadmin.png` | Database `yukikotoba_db` dibuat di pgAdmin (tabel masih kosong) | Instruksi 1: Server PostgreSQL dan database |
| 2 | `02-instalasi-prisma.png` | Instalasi Prisma 7 (`prisma`, `tsx`, `@prisma/client`, `@prisma/adapter-pg`, `dotenv`) | Instruksi 2: Persiapan Prisma |
| 3 | `03-prisma-init.png` | Inisialisasi Prisma dengan `npx prisma init` (membuat `schema.prisma`, `prisma7.config.ts`, `.env`) | Instruksi 2: Persiapan Prisma |
| 4 | `04-schema-prisma-kosakata.png` | Model `Kosakata` dan enum `JlptLevel` di `schema.prisma` | Instruksi 2: Rancangan model Prisma |
| 5 | `05-prisma-migrate-dev.png` | Migrasi awal `npx prisma migrate dev --name init_kosakata` berhasil | Instruksi 3: Migrasi awal |
| 6 | `06-tabel-kosakata-pgadmin.png` | Tabel `kosakata` beserta kolomnya terbentuk di PostgreSQL (dilihat di pgAdmin) | Instruksi 3: Migrasi awal |
| 7 | `07-prisma-generate.png` | Membuat Prisma Client dengan `npx prisma generate` | Instruksi 3: Migrasi awal |
| 8 | `08-prisma-service.png` | `PrismaService` sebagai provider yang terhubung ke PostgreSQL lewat adapter `PrismaPg` | Instruksi 4: PrismaService |
| 9 | `09-server-terhubung-database.png` | Server NestJS berjalan dan `PrismaModule` berhasil dimuat | Instruksi 4: PrismaService |
| 10 | `10-service-kosakata-prisma.png` | `KosakataService` memakai Prisma Client menggantikan penyimpanan array | Instruksi 4: Menghubungkan PrismaService ke service |
| 11 | `11-unit-test-service-prisma.png` | Hasil unit test dengan `PrismaService` tiruan (20 test lulus) | Instruksi 4: Menghubungkan PrismaService ke service (tambahan) |
| 12 | `12-e2e-test-database.png` | Hasil e2e test dengan database PostgreSQL sungguhan (5 test lulus) | Instruksi 4: Menghubungkan PrismaService ke service (tambahan) |
| 13 | `13-seed-data-awal.png` | Mengisi 30 kosakata awal dengan `npx prisma db seed` | Instruksi 5: Data awal |
| 14 | `14-data-kosakata-pgadmin.png` | Isi tabel `kosakata` setelah seed (30 baris) di pgAdmin | Instruksi 5: Data awal |
| 15 | `15-crud-post-tambah.png` | REST Client: POST `/kosakata` menyimpan kosakata ke database (201 Created) | Instruksi 5: CRUD (create) |
| 16 | `16-crud-get-semua.png` | REST Client: GET `/kosakata` mengambil semua kosakata dari database (200 OK) | Instruksi 5: CRUD (read) |
| 17 | `17-crud-patch-ubah.png` | REST Client: PATCH `/kosakata/:id` mengubah kosakata di database (200 OK) | Instruksi 5: CRUD (update) |
| 18 | `18-crud-error-409.png` | REST Client: kosakata duplikat ditolak oleh constraint `@unique` (409 Conflict) | Instruksi 5: CRUD (error) |
| 19 | `19-data-tetap-ada-setelah-restart.png` | Setelah server di-restart, kosakata masih bisa diambil dengan GET `/kosakata/:id` (data permanen) | Instruksi 5: Data tersimpan permanen |
| 20 | `20-data-tersimpan-pgadmin.png` | Data kosakata yang diubah lewat API tersimpan di tabel PostgreSQL | Instruksi 5: Data tersimpan permanen |
| 21 | `21-crud-delete-hapus.png` | REST Client: DELETE `/kosakata/:id` menghapus kosakata dari database (200 OK) | Instruksi 5: CRUD (delete) |
| 22 | `22-crud-error-404.png` | REST Client: kosakata yang sudah dihapus tidak ditemukan (404 Not Found) | Instruksi 5: CRUD (error) |
| 23 | `23-statistik-service.png` | Method `statistik()` dengan query lanjutan `count`, `where`, `groupBy`, dan `$transaction` | Instruksi 6 (opsional): Endpoint query lanjutan |
| 24 | `24-rest-get-statistik.png` | REST Client: GET `/kosakata/statistik` (200 OK) | Instruksi 6 (opsional): Endpoint query lanjutan |
| 25 | `25-unit-test-statistik.png` | Hasil unit test termasuk test statistik (22 test lulus) | Instruksi 6 (opsional): Endpoint query lanjutan (tambahan) |
| 26 | `26-e2e-test-statistik.png` | Hasil e2e test termasuk test statistik (6 test lulus) | Instruksi 6 (opsional): Endpoint query lanjutan (tambahan) |
| 27 | `27-tampilan-desktop-progres-belajar.png` | Tampilan desktop: halaman Kosakata dengan kartu Progres Belajar dari endpoint statistik | Tampilan desktop |
| 28 | `28-tampilan-desktop-update-hafal.png` | Tampilan desktop: persentase progres berubah setelah kosakata ditandai hafal | Tampilan desktop |
| 29 | `29-tampilan-mobile-progres-belajar.png` | Tampilan mobile (DevTools): kartu Progres Belajar | Tampilan mobile |
| 30 | `30-tampilan-mobile-daftar-kosakata.png` | Tampilan mobile (DevTools): daftar kosakata dari database | Tampilan mobile |

## Tugas 9: NestJS Dasar + Struktur MVC

Semua file berada di folder [`screenshots/tugas-09/`](screenshots/tugas-09/). Kolom **Bagian** mengikuti nomor langkah pada soal Tugas 9.

| No | File | Judul | Bagian |
|----|------|-------|--------|
| 1 | `01-instalasi-nest-cli.png` | Instalasi Nest CLI dan pengecekan versi Node.js, npm, dan Nest | Persiapan |
| 2 | `02-struktur-folder-backend.png` | Struktur folder proyek backend NestJS dan port 3001 pada `main.ts` | Persiapan |
| 3 | `03-server-nestjs-berjalan.png` | Server NestJS berjalan di `http://localhost:3001` | Persiapan |
| 4 | `04-generate-resource-kosakata.png` | Membuat resource Kosakata dengan `nest g resource kosakata` | Langkah 1–2: Data utama dan resource |
| 5 | `05-entity-kosakata.png` | Entity `Kosakata` dengan 10 field dan tipe data yang bervariasi | Langkah 2: Entity |
| 6 | `06-service-crud.png` | Service Kosakata dengan operasi CRUD (create, findAll, findOne, update, remove) di array memori | Langkah 3: Service |
| 7 | `07-unit-test-service.png` | Hasil unit test Service Kosakata dengan Vitest (8 test lulus) | Langkah 3: Service (tambahan) |
| 8 | `08-controller-kosakata.png` | Controller Kosakata dengan method GET, POST, PATCH, DELETE dan dependency injection Service | Langkah 4: Controller |
| 9 | `09-route-terdaftar.png` | Server NestJS memetakan rute GET, POST, PATCH, DELETE untuk `/kosakata` | Langkah 4: Controller |
| 10 | `10-dto-validasi.png` | DTO `CreateKosakataDto` dengan aturan class-validator (`@IsString`, `@IsNotEmpty`, `@MaxLength`, `@IsIn`, `@IsBoolean`, `@IsOptional`) | Langkah 5: DTO dan validasi |
| 11 | `11-validation-pipe-global.png` | Mengaktifkan `ValidationPipe` secara global di `main.ts` | Langkah 5: DTO dan validasi |
| 12 | `12-unit-test-dto.png` | Hasil unit test validasi DTO (17 test lulus) | Langkah 5: DTO dan validasi (tambahan) |
| 13 | `13-exception-handling.png` | `NotFoundException` dan `ConflictException` di Service Kosakata | Langkah 6: Penanganan error |
| 14 | `14-e2e-test-error.png` | Hasil e2e test skenario error 404, 409, dan 400 (5 test lulus) | Langkah 6: Penanganan error (tambahan) |
| 15 | `15-rest-post-tambah.png` | REST Client: POST `/kosakata` menambah kosakata (201 Created) | Langkah 7: Pengujian REST Client |
| 16 | `16-rest-get-semua.png` | REST Client: GET `/kosakata` mengambil semua kosakata (200 OK) | Langkah 7: Pengujian REST Client |
| 17 | `17-rest-get-satu.png` | REST Client: GET `/kosakata/:id` mengambil satu kosakata (200 OK) | Langkah 7: Pengujian REST Client |
| 18 | `18-rest-patch-ubah.png` | REST Client: PATCH `/kosakata/:id` mengubah kosakata (200 OK) | Langkah 7: Pengujian REST Client |
| 19 | `19-rest-error-409.png` | REST Client: menambah kosakata duplikat ditolak (409 Conflict) | Langkah 7: Pengujian REST Client (error) |
| 20 | `20-rest-delete-hapus.png` | REST Client: DELETE `/kosakata/:id` menghapus kosakata (200 OK) | Langkah 7: Pengujian REST Client |
| 21 | `21-rest-error-404.png` | REST Client: kosakata yang sudah dihapus tidak ditemukan (404 Not Found) | Langkah 7: Pengujian REST Client (error) |
| 22 | `22-rest-error-400-validasi.png` | REST Client: data tidak lolos validasi DTO (400 Bad Request) | Langkah 7: Pengujian REST Client (error) |
| 23 | `23-rest-error-400-uuid.png` | REST Client: format id bukan UUID (400 Bad Request) | Langkah 7: Pengujian REST Client (error, tambahan) |
| 24 | `24-cors-main.png` | Mengaktifkan CORS di `main.ts` agar frontend (`localhost:5173`) dapat mengakses backend | Langkah 8: Integrasi frontend |
| 25 | `25-data-awal-backend.png` | Data awal kosakata kini disediakan backend di `GET /kosakata` | Langkah 8: Integrasi frontend |
| 26 | `26-api-service-frontend.png` | Service API frontend (`kosakataApi.js`) untuk GET, POST, PATCH, DELETE ke backend | Langkah 8: Integrasi frontend |
| 27 | `27-frontend-memuat-data-backend.png` | Halaman Kosakata memuat 30 kosakata dari backend (`GET /kosakata` di tab Network) | Langkah 8: Integrasi frontend |
| 28 | `28-frontend-tambah-kosakata.png` | Alur menambah data: kosakata baru tersimpan lewat `POST /kosakata` (201) dan tampil di daftar | Langkah 8: Integrasi frontend (tambah data) |
| 29 | `29-frontend-error-duplikat.png` | Pesan error dari backend tampil di form saat kosakata duplikat (409) | Langkah 8: Integrasi frontend (error) |
| 30 | `30-frontend-ubah-hafal.png` | Alur mengubah data: menandai kosakata sudah dihafal lewat `PATCH /kosakata/:id` (200) | Langkah 8: Integrasi frontend (ubah data) |
| 31 | `31-frontend-konfirmasi-hapus.png` | Dialog konfirmasi sebelum menghapus kosakata | Langkah 8: Integrasi frontend (hapus data) |
| 32 | `32-frontend-hapus-berhasil.png` | Alur menghapus data: kosakata terhapus lewat `DELETE /kosakata/:id` (200) | Langkah 8: Integrasi frontend (hapus data) |
| 33 | `33-frontend-data-tersimpan-backend.png` | Setelah halaman di-refresh, perubahan tetap ada karena tersimpan di backend | Langkah 8: Integrasi frontend |
