# Static site untuk Dokploy (build type: Dockerfile). Tidak ada build step.
FROM nginx:alpine
COPY . /usr/share/nginx/html
EXPOSE 80
