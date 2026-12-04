# syntax=docker/dockerfile:1.7
FROM node:22-alpine AS flyer-react-build

WORKDIR /flyer-stylesheet/react

COPY --from=flyer-stylesheet react/package.json react/package-lock.json ./
RUN npm ci

COPY --from=flyer-stylesheet flyer /flyer-stylesheet/flyer
COPY --from=flyer-stylesheet react/tsconfig.json react/tsconfig.build.json react/vite.config.ts ./
COPY --from=flyer-stylesheet react/src ./src
RUN npm run build

FROM node:22-alpine AS build

WORKDIR /app

COPY --from=flyer-react-build /flyer-stylesheet/react/package.json /flyer-stylesheet/react/package.json
COPY --from=flyer-react-build /flyer-stylesheet/react/dist /flyer-stylesheet/react/dist

COPY package.json package-lock.json .npmrc ./
RUN npm ci

COPY . .

ARG VITE_API_BASE_URL=http://localhost:8080
ENV VITE_API_BASE_URL=${VITE_API_BASE_URL}

RUN npm run build

FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
