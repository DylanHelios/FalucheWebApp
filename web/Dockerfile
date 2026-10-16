FROM node:20-bullseye-slim
WORKDIR /app
ENV npm_config_platform=linux
ENV npm_config_arch=arm64

COPY package.json ./
RUN npm install --legacy-peer-deps

COPY . .

RUN npm run build

EXPOSE 3003
CMD ["npm", "run", "preview", "--", "--host", "0.0.0.0", "--port", "3003"]
