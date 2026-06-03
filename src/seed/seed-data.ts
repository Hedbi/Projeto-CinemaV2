import { hash } from 'bcryptjs';

export async function seedBaseData(prisma: any) {
  const clientProfile = await prisma.profile.upsert({
    where: { name: 'CLIENTE' },
    update: {},
    create: { name: 'CLIENTE' },
  });

  const operatorProfile = await prisma.profile.upsert({
    where: { name: 'OPERADOR' },
    update: {},
    create: { name: 'OPERADOR' },
  });

  await prisma.profile.upsert({
    where: { name: 'ADMIN' },
    update: {},
    create: { name: 'ADMIN' },
  });

  const adminProfile = await prisma.profile.findFirst({ where: { name: 'ADMIN' } });

  if (adminProfile) {
    const adminEmail = 'admin@admin.com';
    const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });

    if (!existingAdmin) {
      await prisma.user.create({
        data: {
          email: adminEmail,
          password: await hash('123123', 10),
          name: 'Usuario Admin',
          profileId: adminProfile.id,
        },
      });
    }
  }

  const operatorEmail = 'operador@cinema.local';
  const existingOperator = await prisma.user.findUnique({ where: { email: operatorEmail } });

  if (!existingOperator) {
    await prisma.user.create({
      data: {
        email: operatorEmail,
        password: await hash('Operador@123', 10),
        name: 'Usuario Operador',
        profileId: operatorProfile.id,
      },
    });
  }

  const genero = await prisma.genero.upsert({
    where: { nome: 'Animação' },
    update: {},
    create: { nome: 'Animação' },
  });

  const sala =
    (await prisma.sala.findFirst({ where: { numero: 'A1' } })) ??
    (await prisma.sala.create({ data: { numero: 'A1', capacidade: 20 } }));

  const films = [
    {
      titulo: 'Minions 1',
      sinopse: 'A origem dos minions em uma aventura divertida para toda a familia.',
      classificacaoEtaria: 'L',
      duracaoMinutos: 91,
    },
    {
      titulo: 'Meu Malvado Favorito 2',
      sinopse: 'Gru enfrenta novos desafios enquanto a familia cresce.',
      classificacaoEtaria: 'L',
      duracaoMinutos: 98,
    },
    {
      titulo: 'Carros 3',
      sinopse: 'Relampago McQueen tenta provar que ainda tem velocidade para vencer.',
      classificacaoEtaria: 'L',
      duracaoMinutos: 102,
    },
  ] as const;

  const createdFilms = [] as Array<{ id: number; titulo: string; duracaoMinutos: number }>;

  for (const film of films) {
    const existing = await prisma.filme.findFirst({ where: { titulo: film.titulo } });
    if (existing) {
      createdFilms.push(existing);
      continue;
    }

    const created = await prisma.filme.create({
      data: {
        ...film,
        generoId: genero.id,
        dataInicioExibicao: new Date(),
        dataFinalExibicao: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
      },
    });
    createdFilms.push(created);
  }

  const baseHour = Date.now() + 1000 * 60 * 60 * 24;

  for (let index = 0; index < createdFilms.length; index += 1) {
    const film = createdFilms[index];
    const horarioInicio = new Date(baseHour + index * 1000 * 60 * 60 * 3);
    const existingSessao = await prisma.sessao.findFirst({
      where: {
        filmeId: film.id,
        salaId: sala.id,
        horarioInicio,
      },
    });

    if (!existingSessao) {
      await prisma.sessao.create({
        data: {
          filmeId: film.id,
          salaId: sala.id,
          horarioInicio,
          valorIngresso: index === 0 ? 18.0 : index === 1 ? 19.0 : 20.0,
        },
      });
    }
  }

  const snacks = [
    { nome: 'Pipoca', descricao: 'Pipoca grande amanteigada', preco: 18.9, itensDescricao: 'Pipoca salgada grande' },
    { nome: 'Refrigerante', descricao: 'Refrigerante 700ml gelado', preco: 12.5, itensDescricao: 'Refrigerante 700ml' },
    { nome: 'Combo Família', descricao: 'Pipoca + 2 refrigerantes', preco: 32.9, itensDescricao: 'Pipoca, 2 refrigerantes' },
  ] as const;

  for (const snack of snacks) {
    await prisma.lancheCombo.upsert({
      where: { nome: snack.nome },
      update: {},
      create: snack,
    });
  }

  void clientProfile;
}