ARG MODULE=hmi
FROM reg.tqartisan.com/base/node:22.21.1-alpine3.22 AS builder
ARG MODULE
WORKDIR /app

# 1. 安装全局 pnpm
RUN npm install -g pnpm --registry=https://registry.npmmirror.com

# 2. 复制 Monorepo 配置和所有子包的 package.json
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY packages/${MODULE}/package.json ./packages/${MODULE}/
COPY packages/utils/package.json ./packages/utils/
COPY packages/hmi/package.json ./packages/hmi/
COPY packages/materials/package.json ./packages/materials/

# 3. 安装基础依赖
RUN pnpm install --frozen-lockfile

# 4. 复制源代码
COPY . .

RUN pnpm -F ${MODULE} add crypto-js axios lodash dayjs axios-retry qs lodash-es @types/qs simplebar-vue simplebar echarts vue-echarts @vueuse/core dayjs @sa/color && \
    pnpm -F materials add @sa/color && \
    pnpm -F ${MODULE} add -D @types/crypto-js && \
    pnpm -F utils add localforage nanoid klona crypto-js && \
    pnpm -F utils add -D @types/crypto-js

# 6. 执行构建
RUN pnpm -F ${MODULE} run build-only

# --- Production Stage ---
FROM reg.tqartisan.com/base/nginx:stable-alpine AS server
ARG MODULE
# 7. 从 builder 阶段复制构建产物
COPY --from=builder /app/packages/${MODULE}/dist/ /usr/share/nginx/html/
COPY --from=builder /app/nginx.conf /etc/nginx/

EXPOSE 80 443
CMD ["nginx", "-g", "daemon off;"]