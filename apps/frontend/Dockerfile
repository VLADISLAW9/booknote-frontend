FROM node:24.24.0-bookworm-slim AS build
WORKDIR /app
COPY package.json yarn.lock ./
COPY apps/frontend/package.json apps/frontend/
RUN npm pkg delete scripts.prepare \
    && yarn install --frozen-lockfile --non-interactive

COPY --chown=node:node apps/frontend/ apps/frontend/
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL} NEXT_TELEMETRY_DISABLED=1
RUN chown node:node apps/frontend
USER node
RUN yarn workspace booknote-frontend build

FROM node:24.24.0-bookworm-slim
WORKDIR /app
COPY --from=build /app ./
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
USER node
CMD ["yarn", "workspace", "booknote-frontend", "start:prod"]
