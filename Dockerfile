# syntax=docker/dockerfile:1

FROM node:22-alpine AS base
WORKDIR /app
RUN apk add --no-cache git

FROM base AS build
COPY package.json package-lock.json ./
RUN npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Données OCR françaises (modèle LSTM « best_int », celui que tesseract.js télécharge par défaut)
FROM alpine:3 AS tessdata
ARG TESSDATA_URL=https://cdn.jsdelivr.net/npm/@tesseract.js-data/fra/4.0.0_best_int/fra.traineddata.gz
RUN wget -qO- "$TESSDATA_URL" | gunzip > /fra.traineddata

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
ENV TESSDATA_PATH=/app/tessdata
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=tessdata /fra.traineddata ./tessdata/fra.traineddata
COPY --chown=node:node package.json ./
USER node
EXPOSE 3000
CMD ["node", "dist/index.js"]
