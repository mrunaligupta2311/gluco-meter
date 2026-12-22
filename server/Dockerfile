FROM node:22-alpine

ENV NODE_ENV=production
WORKDIR /app

RUN corepack enable

COPY package.json pnpm-lock.yaml ./
RUN pnpm install --prod --frozen-lockfile

COPY --chown=node:node src ./src

USER node

EXPOSE 5000

CMD ["sh", "-c", "pnpm migrate && pnpm start"]
