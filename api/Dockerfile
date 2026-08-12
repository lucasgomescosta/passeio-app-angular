FROM node:22-alpine

WORKDIR /app

RUN npm install -g json-server@0.17.4 && npm cache clean --force

COPY --chown=node:node ./db.production.json .

USER node

EXPOSE 4000

ENTRYPOINT ["json-server", "db.production.json", "--host", "0.0.0.0", "--port", "4000"]
