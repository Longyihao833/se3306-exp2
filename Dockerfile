# 实验二 lab2-blog 部署镜像：多阶段构建（Vite 打包 → nginx 静态托管）
FROM node:20-alpine AS build
WORKDIR /app

RUN corepack enable && corepack prepare pnpm@9.15.0 --activate

# 先只复制依赖清单，利用镜像层缓存
COPY lab2-blog/package.json ./lab2-blog/package.json
COPY lab2-blog/pnpm-lock.yaml ./lab2-blog/pnpm-lock.yaml
COPY lab2-blog/pnpm-workspace.yaml ./lab2-blog/pnpm-workspace.yaml
RUN cd lab2-blog && pnpm install --frozen-lockfile

# 再复制源码并构建
COPY lab2-blog/ ./lab2-blog/
RUN cd lab2-blog && pnpm build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/lab2-blog/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
