FROM node:24-bookworm-slim
WORKDIR /store
COPY package*.json ./
RUN npm ci
COPY app ./app
COPY *.mjs tsconfig.json ./
RUN npm run build && mkdir /data && chown node:node /data
USER node
ENV HOST=0.0.0.0 DATA_DIR=/data
VOLUME /data
EXPOSE 3000
CMD ["node","server.mjs"]
