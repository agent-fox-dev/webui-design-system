# The standalone deployment: a Node.js server that serves the website and the API.
#   docker build -t webui .
#   docker run --rm -p 8080:8080 --env-file .env webui

FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build:node

# The server is bundled with its dependencies, so the image holds only dist/.
FROM node:22-alpine
ENV NODE_ENV=production PORT=8080
WORKDIR /app
COPY --from=build /app/dist/node ./dist/node
USER node
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -qO- http://127.0.0.1:${PORT}/healthz || exit 1
CMD ["node", "dist/node/server/node.js"]
