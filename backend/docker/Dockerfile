ARG NODE_IMAGE_TAG=26-bookworm-slim

FROM node:${NODE_IMAGE_TAG}

ARG BACKEND_PORT=3200

WORKDIR /app

ENV NODE_ENV=development

COPY . .

RUN npm i --verbose

RUN mkdir -p /app/modules/transfer/uploads
RUN chmod -R 777 /app/modules/transfer/uploads

EXPOSE ${BACKEND_PORT}

CMD ["npm", "run", "dev"]
