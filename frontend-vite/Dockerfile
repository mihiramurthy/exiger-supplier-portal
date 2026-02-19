# Stage 1: Build Vite app
FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm install
COPY . .
#npm run build does not work
RUN npx vite build

# Stage 2: Serve static build
FROM nginx:1.27-alpine AS runner

COPY --from=build /app/dist /usr/share/nginx/html

# SPA fallback for client-side routing
COPY <<'EOF' /etc/nginx/conf.d/default.conf
server {
  listen 3000;
  server_name _;
  root /usr/share/nginx/html;
  index index.html;

  location / {
    try_files $uri /index.html;
  }
}
EOF

EXPOSE 3000

CMD ["nginx", "-g", "daemon off;"]
