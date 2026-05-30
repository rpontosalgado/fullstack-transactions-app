import bcryptjs from 'bcryptjs';
import { sequelize } from './config/database';
import { User, Transaction } from './models';

async function seed() {
  try {
    await sequelize.sync({ force: true });
    console.log('Tables reset');

    const hash = (password: string) => bcryptjs.hashSync(password, 10);

    const [, joao, maria, pedro] = await User.bulkCreate(
      [
        {
          name: 'Admin',
          email: 'admin@nexdigital.com',
          cpf: '000.000.000-00',
          password: hash('admin123'),
          role: 'admin' as const,
        },
        {
          name: 'João Silva',
          email: 'joao@email.com',
          cpf: '28227930000',
          password: hash('password123'),
          role: 'user' as const,
        },
        {
          name: 'Maria Souza',
          email: 'maria@email.com',
          cpf: '11122233344',
          password: hash('password123'),
          role: 'user' as const,
        },
        {
          name: 'Pedro Costa',
          email: 'pedro@email.com',
          cpf: '55566677788',
          password: hash('password123'),
          role: 'user' as const,
        },
      ],
      { returning: true },
    );

    console.log(`Created ${4} users`);

    await Transaction.bulkCreate([
      {
        userId: joao.id,
        cpf: '282.279.300-00',
        description: 'Venda do produto X',
        transDate: '2022-10-10',
        points: 10000,
        value: 10000.0,
        status: 'Aprovado' as const,
      },
      {
        userId: joao.id,
        cpf: '282.279.300-00',
        description: 'Venda do produto Y',
        transDate: '2022-10-10',
        points: 10000,
        value: 10000.0,
        status: 'Reprovado' as const,
      },
      {
        userId: maria.id,
        cpf: '111.222.333-44',
        description: 'Venda do produto Z',
        transDate: '2022-11-15',
        points: 5000,
        value: 5000.0,
        status: 'Em avaliação' as const,
      },
      {
        userId: maria.id,
        cpf: '111.222.333-44',
        description: 'Venda do produto W',
        transDate: '2022-12-01',
        points: 7500,
        value: 7500.0,
        status: 'Aprovado' as const,
      },
      {
        userId: pedro.id,
        cpf: '555.666.777-88',
        description: 'Venda do produto V',
        transDate: '2023-01-20',
        points: 3000,
        value: 3000.0,
        status: 'Em avaliação' as const,
      },
    ]);

    console.log(`Created ${5} transactions`);

    await sequelize.close();
    console.log('Seed completed successfully');
    process.exit(0);
  } catch (error) {
    console.error('Seed failed:', error);
    process.exit(1);
  }
}

seed();
