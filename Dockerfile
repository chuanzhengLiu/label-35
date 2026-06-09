# 构建阶段
FROM node:20-alpine3.16 AS builder
WORKDIR /app
COPY package*.json ./
RUN npm config set registry https://registry.npmmirror.com
RUN npm ci
COPY . .
RUN npx prisma generate
RUN npm run build

# 生产阶段
FROM node:20-alpine3.16
WORKDIR /app
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/prisma ./prisma
RUN npm config set registry https://registry.npmmirror.com
RUN npm install --production ts-node typescript @types/node @types/bcryptjs
EXPOSE 8000
CMD ["sh", "-c", "npx prisma db push && npm start"]