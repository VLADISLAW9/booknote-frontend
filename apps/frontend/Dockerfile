FROM node:24.24.0-bookworm-slim AS build
WORKDIR /app
COPY package.json yarn.lock ./
COPY apps/frontend/package.json apps/frontend/
RUN npm pkg delete scripts.prepare \
    && yarn install --frozen-lockfile --non-interactive

COPY --chown=node:node apps/frontend/ apps/frontend/
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL} NEXT_TELEMETRY_DISABLED=1 BOOKNOTE_STANDALONE=1
RUN chown node:node apps/frontend
USER node
RUN yarn workspace booknote-frontend build

FROM node:24.24.0-bookworm-slim
WORKDIR /app
COPY --from=build --chown=node:node /app/apps/frontend/.next/standalone ./
COPY --from=build --chown=node:node /app/apps/frontend/.next/static ./apps/frontend/.next/static
COPY --from=build --chown=node:node /app/apps/frontend/public ./apps/frontend/public
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0
USER node
CMD ["node", "apps/frontend/server.js"]
