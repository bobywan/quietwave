# Build de la PWA (apps/web) puis service statique par nginx. Ni le bureau Tauri ni les tests n'entrent dans l'image.
FROM node:lts-alpine AS build
WORKDIR /app
RUN corepack enable
COPY . .
RUN pnpm install --frozen-lockfile
RUN pnpm build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 80
