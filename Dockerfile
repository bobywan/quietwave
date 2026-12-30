# Build de la PWA (apps/web) puis service statique par nginx. Ni le bureau Tauri ni les tests n'entrent dans l'image.
FROM node:lts-alpine AS build
WORKDIR /app
COPY . .
# Node 26 n'embarque plus corepack : pnpm est installé à la version fixée par package.json.
RUN npm install -g "$(node -p "require('./package.json').packageManager")"
RUN pnpm install --frozen-lockfile
RUN pnpm build

FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/apps/web/dist /usr/share/nginx/html
EXPOSE 80
