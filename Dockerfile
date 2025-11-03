# Build stage
FROM node:20-alpine AS builder
WORKDIR /app

RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    cairo-dev \
    pango-dev \
    jpeg-dev \
    giflib-dev

# Add build argument for environment
ARG BUILD_ENV=dev

# Copy package files first to leverage Docker cache
COPY package.json yarn.lock ./
# Copy local dependency before install
COPY ckeditor5 ./ckeditor5
RUN yarn install --frozen-lockfile

# Copy rest of the code
COPY . .
# Copy environment file based on build arg
COPY .env.${BUILD_ENV} ./.env
RUN yarn build

# Production stage
FROM node:20-alpine
WORKDIR /app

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
