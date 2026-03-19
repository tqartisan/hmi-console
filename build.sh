#!/bin/bash

set -x
set -e

SOURCE_DIR="$(readlink -f "$(dirname "$0")")"

build-hmi() {
    # 编译前端
    cd "$SOURCE_DIR"
    pnpm install
    pnpm -F hmi build-only
}

package-hmi() {
    mkdir -p "$SOURCE_DIR"/dist
    build-hmi
    cd "$SOURCE_DIR"/packages/hmi && tar --exclude='._*' --no-xattrs -czf "$SOURCE_DIR"/dist/hmi-dist.tar.gz dist/
}

docker-build-hmi() {
    local IMAGE_NAME="hmi-console"
    local IMAGE_VERSION=${IMAGE_VERSION:-"0.0.1"}
    local REPOSITORY_NAME=${REPOSITORY_NAME:-"swr.cn-north-4.myhuaweicloud.com/issedb"}

    # 确保在根目录 (SOURCE_DIR) 执行 Docker build
    cd "$SOURCE_DIR"

    echo "Building Docker image from root context..."

    # 直接构建，Docker 会自己处理安装和编译
    # shellcheck disable=SC2086
    docker build -t ${REPOSITORY_NAME}/${IMAGE_NAME}:"${IMAGE_VERSION}" -f Dockerfile .

    echo "Success build image: ${REPOSITORY_NAME}/${IMAGE_NAME}:${IMAGE_VERSION}"
}

docker-build-hmi-multi() {
    local IMAGE_NAME="hmi-console"
    local IMAGE_VERSION=${IMAGE_VERSION:-"0.0.1"}
    local REPOSITORY_NAME=${REPOSITORY_NAME:-"swr.cn-north-4.myhuaweicloud.com/issedb"}

    cd "$SOURCE_DIR"

    # build multi-arch image
    docker buildx build --platform=linux/amd64,linux/arm64 -t "${REPOSITORY_NAME}/${IMAGE_NAME}:${IMAGE_VERSION}" . --load

    echo "Success build multi-arch image: ${REPOSITORY_NAME}/${IMAGE_NAME}:${IMAGE_VERSION}"
}

docker-push-hmi() {
    local IMAGE_NAME="hmi-console"
    local IMAGE_VERSION=${IMAGE_VERSION:-"0.0.1"}
    local REPOSITORY_NAME=${REPOSITORY_NAME:-"swr.cn-north-4.myhuaweicloud.com/issedb"}

    # shellcheck disable=SC2086
    docker push ${REPOSITORY_NAME}/${IMAGE_NAME}:"${IMAGE_VERSION}"
    echo "Success push image: ${REPOSITORY_NAME}/${IMAGE_NAME}:${IMAGE_VERSION}"
}

docker-push-hmi-multi() {
    local IMAGE_NAME="hmi-console"
    local IMAGE_VERSION=${IMAGE_VERSION:-"0.0.1"}
    local REPOSITORY_NAME=${REPOSITORY_NAME:-"swr.cn-north-4.myhuaweicloud.com/issedb"}

    docker buildx build --platform=linux/amd64,linux/arm64 -t "${REPOSITORY_NAME}/${IMAGE_NAME}:${IMAGE_VERSION}" . --push
    echo "Success push multi-arch image: ${REPOSITORY_NAME}/${IMAGE_NAME}:${IMAGE_VERSION}"
}

# 命令行参数处理
if [[ $# -gt 0 ]]; then
    if declare -f "$1" >/dev/null; then
        "$@" || error "Command failed: $*"
    else
        error "Function not found: $1"
    fi
else
    echo "Usage: $0 {install-func-name|...}"
    exit 1
fi
