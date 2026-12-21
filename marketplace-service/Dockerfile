FROM node:20-alpine
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN corepack enable && pnpm install --frozen-lockfile --ignore-scripts && pnpm rebuild sharp --dangerously-allow-all-builds
COPY . .
ENV NODE_ENV=production
EXPOSE 3000
CMD ["pnpm", "start"]
