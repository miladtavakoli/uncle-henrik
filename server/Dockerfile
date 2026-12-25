FROM node:22-alpine
WORKDIR /app
COPY server/package.json server/server.js ./
RUN mkdir /data && chown node:node /data
USER node
VOLUME /data
CMD ["node", "server.js"]
