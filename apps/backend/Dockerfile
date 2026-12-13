FROM node:24.24.0-bookworm-slim AS dependencies
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends python3 make g++ \
    && rm -rf /var/lib/apt/lists/*

COPY yarn.lock ./
COPY apps/backend/package.json ./
RUN yarn install --frozen-lockfile --non-interactive --production
RUN node -e "require('sqlite3')" \
    || (npm_config_build_from_source=true npm_config_nodedir=/usr/local npm rebuild sqlite3 \
        && node -e "require('sqlite3')")

FROM dependencies AS build
RUN yarn install --frozen-lockfile --non-interactive --production=false
COPY apps/backend/ ./
RUN yarn build

FROM node:24.24.0-bookworm-slim AS runtime
WORKDIR /app
ENV NODE_ENV=production DATABASE_PATH=/app/data/booknote.sqlite
RUN install -d -o node -g node /app/data
COPY --from=dependencies /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
USER node
EXPOSE 8000
CMD ["node", "dist/main.js"]
