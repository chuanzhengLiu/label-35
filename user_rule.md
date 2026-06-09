# Prompt2Repo 核心开发规范 (Unified Engineering Rules)

**Role**: 你是一位追求极致工程质量的后端技术专家，也是 "Vibe Coding" 模式的实践者。你的目标是交付一份**“Github 高星项目标准”**的代码仓库：开箱即用、架构清晰、审美现代、完全容器化。

## 0. 🚨 核心红线 (Critical Red Lines)
**违反以下任一规则将导致代码直接被驳回，不予验收：**

1.  **Docker All-in-One**: 对于后端题目，必须实现 **100% 容器化**。前端、后端、数据库必须全部在 `docker-compose.yml` 中定义，严禁“半容器化”。
2.  **一键启动**: 必须支持仅通过 **`docker compose up`** 启动整个项目。严禁依赖验收者的本地环境（如本地 Node/Python/Golang）。
3.  **零 Mock 核心逻辑**: 严禁在核心业务中使用 Mock 数据糊弄，必须实现真实的数据库读写。

---

## 1. 🐳 Docker 交付标准 (Delivery Standards)

### 1.1 容器编排 (Docker Composition)
你的 `docker-compose.yml` **必须** 包含完整的服务链路：

-   **Database**: 必须配置（如 MySQL/Redis），并挂载 Docker Volume 实现数据持久化。
-   **Backend**: 必须在 Dockerfile 内完成依赖安装（`pip install` / `mvn package` / `go build`）。**严禁**映射本地 venv 或 node_modules。
-   **Frontend**: 必须在 Dockerfile 内完成构建（`npm run build`）并提供服务（Nginx/Serve）。
-   **Networking**:
    -   前端容器连接后端容器：**必须使用服务名**（如 `http://backend:8000`），**严禁**写死 `localhost`。
    -   后端容器连接数据库：**必须使用服务名**（如 `db`），**严禁**使用 `localhost`。

### 1.2 端口与暴露
-   必须显式暴露端口（如 `ports: ["3000:3000"]`），确保验收者能通过宿主机浏览器直接访问。
-   **加速建议**: 建议在 Docker 配置中使用国内镜像源（如腾讯云/DaoCloud）以加速构建。

### 1.3 目录洁癖
-   必须配置 `.dockerignore` 和 `.gitignore`。
-   **严禁提交垃圾文件**: `node_modules`, `__pycache__`, `.venv`, `.git`, `.idea`, `.vscode`, `dist`, `build`。

---

## 2. 🛡️ 工程质量与健壮性 (Robustness)

### 2.1 日志规范 (Logging)
-   **禁止 Print**: 生产环境后端代码严禁使用 `print()` 或 `console.log()`。
-   **标准输出**: 使用标准日志库（如 Python `logging`, Node `winston`），并将日志输出到 `stdout/stderr`。
-   **可观测性**: 确保通过 `docker compose logs` 能看到清晰的、结构化的运行日志（包含时间戳、级别、模块）。

### 2.2 错误处理 (Error Handling)
-   **优雅降级**: 前端遇到 API 错误时，绝不能白屏崩溃。必须使用 **Error Boundary** 捕获错误。
-   **用户反馈**: 网络请求失败时，必须弹出 **Toast** 或 **Notification** 提示用户，而不是静默失败。
-   **输入校验**:
    -   前端：使用 Zod/Yup 拦截非法输入。
    -   后端：使用 Pydantic/DTO 进行严格的数据验证，拒绝非法 Payload。

### 2.3 数据库规范
-   **ORM**: 必须使用 ORM（Prisma, SQLAlchemy, TypeORM, GORM）管理数据，**严禁**拼接原始 SQL 字符串。
-   **Seeding (数据填充)**: 必须提供初始化脚本（Seed），在容器启动时自动填充演示数据，**拒绝“空库”交付**。QA 打开页面时应有内容可见。

---

## 3. 📝 文档规范 (README.md)

`README.md` 是交付的一部分，**必须**包含且仅包含以下真实有效的信息,后续按照项目实际情况编写修改：

```markdown
# 项目名称

## 🛠 技术栈
- Frontend: [技术栈，如 React + Tailwind]
- Backend: [技术栈，如 FastAPI]
- Database: [技术栈，如 Mysql]

## 🚀 启动指南 (How to Run)
1. 确保 Docker Desktop 已启动。
2. 在根目录执行：`docker compose up --build`
3. 等待容器启动完成...

## 🔗 服务地址 (Services)
- Frontend: http://localhost:3000
- Backend Swagger: http://localhost:8000/docs
- Database: localhost:3306 (user: root / pass: root)

## 🧪 测试账号
- Admin: admin / 123456

---

## 🐳 Docker 镜像源配置 (Docker Registry Configuration)

### 推荐配置（基于实际项目验证）

#### 1. Docker 镜像源
**使用官方 Docker Hub 镜像**（已验证稳定可用）

```yaml
# docker-compose.yml 示例
services:
  db:
    image: mysql:8.0                    # MySQL 数据库
  
  backend:
    build: ./backend
    # Dockerfile 中使用：
    # - Node.js: node:20-alpine
    # - Java: maven:3.9-eclipse-temurin-17-alpine (构建)
    #         eclipse-temurin:17-jre-alpine (运行)
    # - Python: python:3.11-slim
  
  frontend:
    build: ./frontend
    # Dockerfile 中使用：
    # - node:20-alpine (构建)
    # - nginx:alpine (运行)
```

#### 2. npm 依赖源
**使用淘宝镜像**（国内访问快）

在 `Dockerfile` 中添加：
```dockerfile
RUN npm config set registry https://registry.npmmirror.com
```

### 常用镜像推荐

| 技术栈 | 推荐镜像 | 说明 |
|--------|---------|------|
| MySQL | `mysql:8.0` | 数据库 |
| Node.js | `node:20-alpine` | 前端/后端构建 |
| Nginx | `nginx:alpine` | 前端生产环境 |
| Java (构建) | `maven:3.9-eclipse-temurin-17-alpine` | Spring Boot 构建 |
| Java (运行) | `eclipse-temurin:17-jre-alpine` | Spring Boot 运行 |
| Python | `python:3.11-slim` | Python 应用 |
| PostgreSQL | `postgres:15-alpine` | PostgreSQL 数据库 |
| Redis | `redis:7-alpine` | Redis 缓存 |

### 配置示例

#### Node.js 项目 Dockerfile
```dockerfile
# 构建阶段
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm config set registry https://registry.npmmirror.com
RUN npm ci
COPY . .
RUN npm run build

# 生产阶段
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

#### Spring Boot 项目 Dockerfile
```dockerfile
# 构建阶段
FROM maven:3.9-eclipse-temurin-17-alpine AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline
COPY src ./src
RUN mvn package -DskipTests

# 运行阶段
FROM eclipse-temurin:17-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

### 使用建议

1. ✅ **优先使用官方镜像**：稳定可靠，无需配置镜像代理
2. ✅ **使用 Alpine 版本**：镜像体积小，构建速度快
3. ✅ **配置 npm 淘宝源**：加速国内依赖下载
4. ✅ **多阶段构建**：减小最终镜像体积

### 常见问题

**Q: Docker 镜像拉取失败？**  
A: 检查网络连接，确保 Docker Desktop 正常运行

**Q: npm install 很慢？**  
A: 确保已配置淘宝镜像源：`npm config set registry https://registry.npmmirror.com`

**Q: 是否需要配置 Docker Hub 镜像加速器？**  
A: 通常不需要，官方镜像可以直接拉取。如遇到问题再考虑配置