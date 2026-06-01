import { OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { openApiRegistry } from './registry';

const baseDocument = {
  openapi: '3.0.0',
  info: {
    title: 'Fullstack Transactions API',
    version: '1.0.0',
    description:
      'REST API for the Fullstack Transactions App. Authenticate with the JWT returned by /api/auth/login and pass it as `Authorization: Bearer <token>` on protected endpoints.',
  },
  tags: [
    { name: 'Auth', description: 'User registration and login' },
    { name: 'Transactions', description: 'List and upload transactions' },
    { name: 'Wallet', description: 'Wallet balance' },
    { name: 'Health', description: 'Liveness probe' },
  ],
};

export function getOpenApiSpec() {
  const generator = new OpenApiGeneratorV3(openApiRegistry.definitions);
  return generator.generateDocument(baseDocument);
}

export async function getOpenApiSpecAsync() {
  return Promise.resolve(getOpenApiSpec());
}
