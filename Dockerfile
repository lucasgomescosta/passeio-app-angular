FROM node:22-alpine AS build

WORKDIR /app

COPY ./package.json ./package-lock.json ./

RUN npm install

COPY . .

RUN npm run build --prod

#etapa 2 rodar a aplicação
FROM nginx:alpine

RUN rm -rf /usr/share/nginx/html/*

COPY --from=build /app/dist/passeio-app/browser /usr/share/nginx/html

# nginx.conf vai para /templates: o entrypoint da imagem roda envsubst e gera o conf.d final,
# substituindo ${API_UPSTREAM} pelo valor real do backend (ex: api:4000)
COPY nginx.conf /etc/nginx/templates/default.conf.template
ENV API_UPSTREAM=api:4000

EXPOSE 80

ENTRYPOINT ["nginx", "-g", "daemon off;"]
