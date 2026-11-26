# Docker Compose 部署（推荐）

拉取已构建镜像，无需本地构建，开箱即用。

GitLab CI 打标签即推送两镜像至私有 Nexus（`v4.nagioa.cn:35483`）：

- `entropycrop/t-knit-utensil:<tag>` — API 服务
- `entropycrop/t-knit-utensil-web:<tag>` — 前端 nginx（含 dist + `/api` 反代）

仓库根目录的 `docker-compose.yml` 编排两个容器，**无需本地构建**，直接拉取即用。
GitLab Release 页面同时提供已固定镜像版本的 `docker-compose.yml` 下载。

## 步骤

```bash
# 1. 登录私有 Nexus 拉取镜像（私有仓需凭据；不打算发布到 Git/Docker Hub）
docker login v4.nagioa.cn:35483

# 2. 启动（仓库根目录，首次自动拉取镜像）
docker compose up -d

# 3. 访问：http://localhost:8080
```

- 端口可通过 `TKU_PORT` 修改，例如 `TKU_PORT=8000 docker compose up -d`
- 配置数据库持久化在仓库根的 `./data` 目录（容器内 `DB_PATH=/app/data/site.db`）
- API 健康检查通过后 nginx 才会启动；两服务均配置日志轮转

## 镜像版本

镜像标签由 `TKU_TAG` 控制，默认 `latest`：

```bash
TKU_TAG=v1.2.3 docker compose up -d
```

CI 会推送完整 tag、主版本、主.次、主.次.修等标签。从 GitLab Release 下载的
`docker-compose.yml` 已将默认值固定为该 Release 的标签，直接启动即为对应版本。

## 相关文件

- `docker-compose.yml` — 生产部署编排（仓库根，两个服务：`api` + `nginx`）
- `docker/docker-compose.build.yml` — 本地构建镜像的 compose 配置
- `docker/nginx.conf` — 内置反代 `http://api:8080`，api 服务名须与 compose 中服务名一致
