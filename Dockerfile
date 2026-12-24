FROM nginx:1.28-alpine
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY public/ /usr/share/nginx/html/
# Stamp the service worker, so phones fetch the game again only when a file changed.
RUN cd /usr/share/nginx/html && build=$(find . -type f | sort | xargs cat | sha256sum | cut -c1-12) && sed -i "s/__BUILD__/$build/" sw.js
