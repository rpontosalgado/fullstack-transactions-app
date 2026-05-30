import { Sequelize } from 'sequelize';

function getEnvVar(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const sequelize = new Sequelize({
  dialect: 'mysql',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  database: getEnvVar('DB_NAME'),
  username: getEnvVar('DB_USER'),
  password: getEnvVar('DB_PASSWORD'),
  logging: false,
});
