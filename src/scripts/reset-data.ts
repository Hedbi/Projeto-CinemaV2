import 'dotenv/config';
import { PrismaService } from '../prisma/prisma.service';
import { seedBaseData } from '../seed/seed-data';

async function resetData() {
  const prisma = new PrismaService();

  try {
    await prisma.$transaction([
      prisma.pedidoIngresso.deleteMany(),
      prisma.pedidoLancheCombo.deleteMany(),
      prisma.ingresso.deleteMany(),
      prisma.pedido.deleteMany(),
      prisma.sessao.deleteMany(),
      prisma.sala.deleteMany(),
      prisma.filme.deleteMany(),
      prisma.lancheCombo.deleteMany(),
      prisma.genero.deleteMany(),
      prisma.address.deleteMany(),
      prisma.user.deleteMany(),
      prisma.profile.deleteMany(),
    ]);

    await seedBaseData(prisma);
  } finally {
    await prisma.$disconnect();
  }
}

resetData()
  .then(() => {
    process.stdout.write('Base limpa e mocks recriados com sucesso.\n');
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });