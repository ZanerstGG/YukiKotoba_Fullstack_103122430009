# YukiKotoba Backend

REST API untuk data **Kosakata** aplikasi YukiKotoba, dibangun dengan [NestJS](https://nestjs.com/) mengikuti pola MVC (Module, Controller, Service, Entity, DTO). Data disimpan di **PostgreSQL** melalui **[Prisma ORM](https://www.prisma.io/) 7**.

Penjelasan lengkap arsitektur, model database, daftar endpoint, validasi, dan penanganan error ada di [README utama](../README.md).

## Persiapan Database

1. Buat database PostgreSQL bernama `yukikotoba_db`.
2. Salin `.env.example` menjadi `.env`, lalu isi password user `postgres` di `DATABASE_URL`.
3. Jalankan:

```bash
cd backend
npm install
npx prisma migrate dev    # membuat tabel kosakata
npx prisma generate       # membuat Prisma Client di src/generated/prisma
npx prisma db seed        # mengisi 30 kosakata awal
```

## Menjalankan

```bash
npm run start:dev
```

Server berjalan di `http://localhost:3001`.

## Perintah Lainnya

```bash
npm run lint        # memeriksa kualitas kode
npm test            # unit test (Vitest, memakai PrismaService tiruan)
npm run test:e2e    # e2e test (membutuhkan PostgreSQL yang aktif)
npm run build       # build produksi ke folder dist/
npx prisma studio   # melihat isi database di browser
```

Untuk pengujian manual, buka [`http/kosakata.http`](http/kosakata.http) dengan ekstensi REST Client.
