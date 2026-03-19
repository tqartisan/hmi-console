# Configuration
SSH_USER ?= 
SSH_PASS ?= 
SSH_HOST ?= 
SSH_PATH ?= ~/hmi-console
SCRIPT_DIR ?= $(shell pwd)
IMAGE_VERSION ?= dev

# Directories to package
DIRS := dist

# Create dist directory if it doesn't exist
$(DIST_DIR):
	mkdir -p $(DIST_DIR)

# Default target
.DEFAULT_GOAL := help

.PHONY: help
help: ## Show this help message
	@echo 'Usage:'
	@echo '  make [target]'
	@echo ''
	@echo 'Targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  \033[36m%-15s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)

.PHONY: build-hmi
build-hmi: ## Build the HMI
	@echo "Building HMI..."
	@bash build.sh build-hmi

.PHONY: pkg-hmi
pkg-hmi: ## Package the directories into a tar.gz file
	@bash build.sh package-hmi

.PHONY: ssh-pull
ssh-pull: ## Pull the latest changes from the remote repository
	@echo "Pulling latest changes from remote repository..."
	sshpass -p $(SSH_PASS) ssh $(SSH_USER)@$(SSH_HOST) "cd $(SSH_PATH) && git pull"

.PHONY: docker
docker: ## 构建Docker镜像
	@echo "正在构建Docker镜像..."
	IMAGE_VERSION=$(IMAGE_VERSION) bash $(SCRIPT_DIR)/build.sh docker-build-hmi
	@echo "Docker镜像构建完成！"

.PHONY: docker-multi
docker-multi: ## 构建多架构Docker镜像 (ARM64 + AMD64)
	@echo "正在构建多架构Docker镜像 (ARM64 + AMD64)..."
	IMAGE_VERSION=$(IMAGE_VERSION) bash $(SCRIPT_DIR)/build.sh docker-build-hmi-multi
	@echo "多架构Docker镜像构建完成！"

.PHONY: docker-push
docker-push: ## 推送Docker镜像到镜像仓库
	@echo "正在推送Docker镜像..."
	@IMAGE_VERSION=$(IMAGE_VERSION) bash $(SCRIPT_DIR)/build.sh docker-push-hmi
	@echo "Docker镜像推送完成！"

.PHONY: docker-push-multi
docker-push-multi: ## 推送多架构Docker镜像到镜像仓库
	@echo "正在推送多架构Docker镜像 (ARM64 + AMD64)..."
	@IMAGE_VERSION=$(IMAGE_VERSION) bash $(SCRIPT_DIR)/build.sh docker-push-hmi-multi
	@echo "多架构Docker镜像推送完成！"

.PHONY: dev
dev: docker ## 启动开发环境
	@echo "正在启动开发环境..."
	@kubectl delete po -n robot -l app.kubernetes.io/component=data-console