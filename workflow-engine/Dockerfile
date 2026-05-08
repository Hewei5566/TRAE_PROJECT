# 阶段1：构建前端
FROM node:18-alpine AS frontend-builder
WORKDIR /app

# 复制前端代码
COPY src/frontend/package*.json ./src/frontend/
COPY src/frontend/tsconfig*.json ./src/frontend/
COPY src/frontend/vite.config.ts ./src/frontend/
COPY src/frontend/index.html ./src/frontend/
COPY src/frontend/src ./src/frontend/src

# 安装前端依赖并构建
RUN cd src/frontend && npm install && npm run build

# 阶段2：构建后端
FROM node:18-alpine AS backend-builder
WORKDIR /app

# 复制后端代码
COPY package*.json ./
COPY tsconfig.backend.json ./
COPY src/backend ./src/backend

# 安装后端依赖并构建
RUN npm install && npm run build:backend

# 阶段3：运行时
FROM node:18-alpine
WORKDIR /app

# 复制构建好的后端代码
COPY --from=backend-builder /app/dist ./dist
COPY --from=backend-builder /app/node_modules ./node_modules
COPY --from=frontend-builder /app/src/frontend/dist ./public

# 复制配置文件
COPY package.json ./

# 暴露端口
EXPOSE 3001

# 启动应用
CMD ["node", "dist/backend/index.js"]