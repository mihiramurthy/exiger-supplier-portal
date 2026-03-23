# Stage 1: Development image with Vite dev server
FROM node:20-alpine AS dev
WORKDIR /app

COPY package*.json ./
RUN npm install
COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev", "--", "--host", "0.0.0.0"]

# Stage 2: Build Vite app
FROM node:20-alpine AS build
WORKDIR /app

COPY package*.json ./
RUN npm install
COPY . .
#npm run build does not work
RUN npx vite build

# Stage 3: Serve static build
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
