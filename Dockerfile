# 实验二 lab2-blog 部署镜像：多阶段构建（Vite 打包 → nginx 静态托管）
# 说明：云托管会克隆仓库根目录并在根目录执行 docker build，所以本 Dockerfile 放在仓库根。
FROM node:20-slim AS build
WORKDIR /app

# 先只复制依赖清单，利用镜像层缓存
COPY lab2-blog/package.json ./lab2-blog/package.json
RUN cd lab2-blog && npm install --no-audit --no-fund

# 再复制源码并构建
COPY lab2-blog/ ./lab2-blog/
RUN cd lab2-blog && npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/lab2-blog/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
