FROM node:24-bookworm-slim AS base
RUN apt-get update && apt-get install -y --no-install-recommends openssl && apt-get clean

FROM base AS build

ENV COREPACK_HOME=/opt/corepack
WORKDIR /app
RUN corepack enable

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/server/package.json apps/server/package.json
COPY apps/web/package.json apps/web/package.json
COPY packages/shared/package.json packages/shared/package.json
RUN pnpm install --frozen-lockfile

COPY . .
RUN pnpm --filter @repo/web build \
    && DATABASE_URL=postgresql://build:build@localhost:5432/build pnpm --filter @repo/server build

FROM base AS runtime

ENV NODE_ENV=production \
    COREPACK_HOME=/opt/corepack
WORKDIR /app/apps/server
RUN corepack enable

COPY --from=build /app/package.json /app/pnpm-lock.yaml /app/pnpm-workspace.yaml /app/
COPY --from=build /opt/corepack /opt/corepack
COPY --from=build /app/node_modules /app/node_modules
COPY --from=build /app/packages/shared /app/packages/shared
COPY --from=build /app/apps/web/package.json /app/apps/web/package.json
COPY --from=build /app/cah-cards-compact.json /app/cah-cards-compact.json
COPY --from=build /app/apps/server/package.json /app/apps/server/prisma.config.ts ./
COPY --from=build /app/apps/server/node_modules ./node_modules
COPY --from=build /app/apps/server/dist ./dist
COPY --from=build /app/apps/server/public ./public
COPY --from=build /app/apps/server/assets ./assets
COPY --from=build /app/apps/server/src ./src

RUN printf '\nverifyDepsBeforeRun: false\n' >> /app/pnpm-workspace.yaml

USER node
EXPOSE 3000
CMD ["node", "dist/index.js"]
