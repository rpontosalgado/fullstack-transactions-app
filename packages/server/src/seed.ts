import crypto from 'crypto';
import bcryptjs from 'bcryptjs';
import { sequelize } from './config/database';
import { User, Transaction } from './models';

const adminId = crypto.randomUUID();
const joaoId = crypto.randomUUID();
const mariaId = crypto.randomUUID();
const pedroId = crypto.randomUUID();

async function seed() {
  try {
    await sequelize.sync({ force: true });
    console.log('Tables reset');

    const hash = (password: string) => bcryptjs.hashSync(password, 10);

    await User.bulkCreate(
      [
        {
          id: adminId,
          name: 'Admin',
          email: 'admin@nexdigital.com',
          cpf: '00000000000',
          password: hash('admin123'),
          role: 'admin' as const,
        },
        {
          id: joaoId,
          name: 'João Silva',
          email: 'joao@email.com',
          cpf: '28227930000',
          password: hash('password123'),
          role: 'user' as const,
        },
        {
          id: mariaId,
          name: 'Maria Souza',
          email: 'maria@email.com',
          cpf: '11122233344',
          password: hash('password123'),
          role: 'user' as const,
        },
        {
          id: pedroId,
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
        userId: joaoId,
        cpf: '28227930000',
        description: 'Venda do produto X',
        transactionDate: '2022-10-10',
        points: 10000,
        value: 10000.0,
        status: 'Aprovado' as const,
      },
      {
        userId: joaoId,
        cpf: '28227930000',
        description: 'Venda do produto Y',
        transactionDate: '2022-10-10',
        points: 10000,
        value: 10000.0,
        status: 'Reprovado' as const,
      },
      {
        userId: mariaId,
        cpf: '11122233344',
        description: 'Venda do produto Z',
        transactionDate: '2022-11-15',
        points: 5000,
        value: 5000.0,
        status: 'Em avaliação' as const,
      },
      {
        userId: mariaId,
        cpf: '11122233344',
        description: 'Venda do produto W',
        transactionDate: '2022-12-01',
        points: 7500,
        value: 7500.0,
        status: 'Aprovado' as const,
      },
      {
        userId: pedroId,
        cpf: '55566677788',
        description: 'Venda do produto V',
        transactionDate: '2023-01-20',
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
