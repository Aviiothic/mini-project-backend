# Multi-stage Dockerfile for Nest.js API
# Build stage
FROM node:18-bullseye AS build
WORKDIR /usr/src/app

# Install build dependencies
COPY package.json package-lock.json* ./
RUN npm ci

# Copy source and build
COPY . .
RUN npm run build

# Production image
FROM node:18-slim
WORKDIR /usr/src/app

# Install minimal system packages required by Oracle client (libaio)
RUN apt-get update \
  && apt-get install -y --no-install-recommends libaio1 ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# Copy built app
COPY --from=build /usr/src/app/dist ./dist
COPY --from=build /usr/src/app/package.json ./package.json

# Install production deps only
RUN npm ci --omit=dev

# Optional: if you mount Oracle Instant Client files into /opt/oracle,
# set LD_LIBRARY_PATH so node-oracledb can find them. If you don't have
# instantclient on the host, the app may fail to start when it tries to
# load the oracledb driver.
ENV NODE_ENV=production
ENV LD_LIBRARY_PATH=/opt/oracle

EXPOSE 3000

# Start the compiled Nest app
CMD ["node", "dist/main.js"]
