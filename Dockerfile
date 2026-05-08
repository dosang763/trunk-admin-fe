# Build stage
FROM node:20-bullseye AS builder
WORKDIR /app

RUN apt-get update && apt-get install -y \
    build-essential \
    libcairo2-dev \
    libpango1.0-dev \
    libjpeg-dev \
    libgif-dev \
    librsvg2-dev \
    python3 \
    && rm -rf /var/lib/apt/lists/*

# Add build argument for environment
ARG BUILD_ENV=dev

# Copy package files first to leverage Docker cache
COPY package.json yarn.lock ./
# Copy local dependency before install
COPY ckeditor5 ./ckeditor5
RUN yarn install

# Copy rest of the code
COPY . .
# Copy environment file based on build arg
COPY .env.${BUILD_ENV} ./.env
RUN yarn build

# Production stage
FROM node:20-bullseye-slim
WORKDIR /app

# Install runtime dependencies for canvas
RUN apt-get update && apt-get install -y \
    libcairo2 \
    libpango-1.0-0 \
    libpangocairo-1.0-0 \
    libjpeg62-turbo \
    libgif7 \
    librsvg2-2 \
    && rm -rf /var/lib/apt/lists/*

# Add runtime argument
ARG BUILD_ENV=dev

# Copy built assets from builder stage
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.env.${BUILD_ENV} ./.env.${BUILD_ENV}
COPY --from=builder /app/public ./public
COPY --from=builder /app/languages ./languages
COPY --from=builder /app/cache ./cache
COPY package.json yarn.lock ./
COPY next.config.js ./
COPY next-env.d.ts ./
COPY postcss.config.js ./
COPY tailwind.config.js ./
COPY tsconfig.json ./
COPY css-data.json ./

EXPOSE 3000

# Use non-root user for better security
USER node

CMD ["yarn", "start"]
