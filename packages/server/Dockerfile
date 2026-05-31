FROM node:22-alpine

RUN corepack enable

WORKDIR /app

COPY package.json yarn.lock .yarnrc.yml ./
COPY packages/server/package.json packages/server/
COPY packages/web/package.json packages/web/

RUN yarn install

COPY packages/server/ packages/server/

EXPOSE 3001

CMD ["yarn", "workspace", "server", "dev"]