FROM node:20-alpine
WORKDIR /app
COPY package.json ./
COPY src ./src
COPY frontend ./frontend
COPY db ./db
COPY docs ./docs
COPY assets ./assets
COPY openapi.yaml README.md ./
EXPOSE 3000
USER node
CMD ["node","src/server.js"]
