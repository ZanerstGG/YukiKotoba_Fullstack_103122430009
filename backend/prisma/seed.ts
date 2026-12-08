import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { kosakataAwal } from '../src/kosakata/data/kosakata-awal.js';

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  const sekarang = Date.now();

  for (const [urutan, kosakata] of kosakataAwal.entries()) {
    // Item pertama dibuat paling baru, supaya tampil paling atas di daftar
    const waktu = new Date(sekarang - urutan * 1000);

    // upsert: kalau kosakata sudah ada dilewati, jadi seed aman dijalankan ulang
    await prisma.kosakata.upsert({
      where: { nihongo: kosakata.nihongo },
      update: {},
      create: { ...kosakata, createdAt: waktu, updatedAt: waktu },
    });
  }

  const total = await prisma.kosakata.count();
  console.log(`Seed selesai: ${total} kosakata ada di database`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
