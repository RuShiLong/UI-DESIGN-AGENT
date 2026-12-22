FROM node:24-bookworm-slim AS build
WORKDIR /app
RUN npm install --global pnpm@11.25.0
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY index.html ./
COPY src ./src
COPY public ./public
RUN pnpm build && pnpm prune --prod

FROM node:24-bookworm-slim
WORKDIR /app
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/dist ./dist
COPY server.mjs agent.mjs db.mjs ./
RUN mkdir data && chown node:node data
USER node
ENV HOST=0.0.0.0 PORT=4173
EXPOSE 4173
CMD ["node","server.mjs"]
