# 校园二手物品交易与资源共享平台后端系统

## 🛠 技术栈
- Backend: TypeScript + Express + Prisma ORM
- Database: MySQL
- Authentication: JWT (JSON Web Token)
- Containerization: Docker + Docker Compose

## 🚀 启动指南 (How to Run)
1. 确保 Docker Desktop 已启动。
2. 在根目录执行：`docker compose up --build`
3. 等待容器启动完成...

## 🔗 服务地址 (Services)
- Backend API: http://localhost:8000/api
- Health Check: http://localhost:8000/health
- Database: localhost:3306 (user: campus / pass: campus / db: campus_second_hand)

## 🧪 测试账号
- Admin: admin@example.com / 123456
- User1: user1@example.com / 123456
- User2: user2@example.com / 123456

## 📁 项目结构
```
├── src/
│   ├── controllers/       # 控制器层，处理 HTTP 请求和响应
│   ├── services/          # 服务层，处理核心业务逻辑
│   ├── repositories/      # 仓库层，处理数据库交互
│   ├── interfaces/        # 接口定义，TypeScript 类型
│   ├── middleware/        # 中间件，如认证和错误处理
│   ├── utils/             # 工具函数，如 JWT 和密码加密
│   └── index.ts           # 应用入口
├── prisma/                # Prisma ORM 配置
│   ├── schema.prisma      # 数据库模型定义
│   └── seed.ts            # 数据填充脚本
├── Dockerfile             # 后端服务 Dockerfile
├── docker-compose.yml     # Docker 容器编排配置
├── package.json           # 项目依赖和脚本
├── tsconfig.json          # TypeScript 编译配置
└── .env                   # 环境变量配置
```

## 📖 核心接口文档

### 1. 用户管理

#### 注册
- **Endpoint**: `POST /api/auth/register`
- **Request Body**:
  ```json
  {
    "username": "user1",
    "email": "user1@example.com",
    "password": "123456",
    "name": "用户1"
  }
  ```
- **Response**:
  ```json
  {
    "code": 201,
    "message": "User registered successfully",
    "data": {
      "token": "jwt-token",
      "user": {
        "id": 1,
        "username": "user1",
        "email": "user1@example.com",
        "name": "用户1",
        "createdAt": "2024-01-01T00:00:00Z"
      }
    }
  }
  ```

#### 登录
- **Endpoint**: `POST /api/auth/login`
- **Request Body**:
  ```json
  {
    "email": "user1@example.com",
    "password": "123456"
  }
  ```
- **Response**:
  ```json
  {
    "code": 200,
    "message": "Login successful",
    "data": {
      "token": "jwt-token",
      "user": {
        "id": 1,
        "username": "user1",
        "email": "user1@example.com",
        "name": "用户1",
        "createdAt": "2024-01-01T00:00:00Z"
      }
    }
  }
  ```

#### 获取个人资料
- **Endpoint**: `GET /api/user/profile`
- **Headers**: `Authorization: Bearer jwt-token`
- **Response**:
  ```json
  {
    "code": 200,
    "message": "Profile retrieved successfully",
    "data": {
      "id": 1,
      "username": "user1",
      "email": "user1@example.com",
      "name": "用户1",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  }
  ```

#### 更新个人资料
- **Endpoint**: `PUT /api/user/profile`
- **Headers**: `Authorization: Bearer jwt-token`
- **Request Body**:
  ```json
  {
    "name": "用户1更新",
    "avatar": "https://example.com/avatar.jpg"
  }
  ```
- **Response**:
  ```json
  {
    "code": 200,
    "message": "Profile updated successfully",
    "data": {
      "id": 1,
      "username": "user1",
      "email": "user1@example.com",
      "name": "用户1更新",
      "avatar": "https://example.com/avatar.jpg",
      "createdAt": "2024-01-01T00:00:00Z"
    }
  }
  ```

### 2. 物品管理

#### 发布物品
- **Endpoint**: `POST /api/items`
- **Headers**: `Authorization: Bearer jwt-token`
- **Request Body**:
  ```json
  {
    "title": "iPhone 13 128GB",
    "description": "9成新，无划痕，配件齐全",
    "price": 4999,
    "condition": "九成新",
    "categoryId": 1
  }
  ```
- **Response**:
  ```json
  {
    "code": 201,
    "message": "Item created successfully",
    "data": {
      "id": 1,
      "title": "iPhone 13 128GB",
      "description": "9成新，无划痕，配件齐全",
      "price": 4999,
      "condition": "九成新",
      "status": "available",
      "userId": 1,
      "categoryId": 1,
      "categoryName": "电子产品",
      "username": "user1",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  }
  ```

#### 搜索物品
- **Endpoint**: `GET /api/items`
- **Query Parameters**:
  - `keyword`: 关键词搜索
  - `minPrice`: 最低价格
  - `maxPrice`: 最高价格
  - `categoryId`: 分类 ID
  - `condition`: 成色
  - `page`: 页码
  - `pageSize`: 每页数量
- **Response**:
  ```json
  {
    "code": 200,
    "message": "Items searched successfully",
    "data": {
      "items": [
        {
          "id": 1,
          "title": "iPhone 13 128GB",
          "description": "9成新，无划痕，配件齐全",
          "price": 4999,
          "condition": "九成新",
          "status": "available",
          "userId": 1,
          "categoryId": 1,
          "categoryName": "电子产品",
          "username": "user1",
          "createdAt": "2024-01-01T00:00:00Z",
          "updatedAt": "2024-01-01T00:00:00Z"
        }
      ],
      "total": 1,
      "page": 1,
      "pageSize": 10
    }
  }
  ```

### 3. 交易管理

#### 下单
- **Endpoint**: `POST /api/orders`
- **Headers**: `Authorization: Bearer jwt-token`
- **Request Body**:
  ```json
  {
    "itemId": 1
  }
  ```
- **Response**:
  ```json
  {
    "code": 201,
    "message": "Order created successfully",
    "data": {
      "id": 1,
      "itemId": 1,
      "itemTitle": "iPhone 13 128GB",
      "buyerId": 2,
      "buyerName": "用户2",
      "sellerId": 1,
      "sellerName": "用户1",
      "price": 4999,
      "status": "pending",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  }
  ```

#### 支付确认
- **Endpoint**: `POST /api/orders/pay`
- **Headers**: `Authorization: Bearer jwt-token`
- **Request Body**:
  ```json
  {
    "orderId": 1
  }
  ```
- **Response**:
  ```json
  {
    "code": 200,
    "message": "Order paid successfully",
    "data": {
      "id": 1,
      "itemId": 1,
      "itemTitle": "iPhone 13 128GB",
      "buyerId": 2,
      "buyerName": "用户2",
      "sellerId": 1,
      "sellerName": "用户1",
      "price": 4999,
      "status": "paid",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  }
  ```

#### 评价
- **Endpoint**: `POST /api/orders/review`
- **Headers**: `Authorization: Bearer jwt-token`
- **Request Body**:
  ```json
  {
    "orderId": 1,
    "rating": 5,
    "review": "非常好的商品，卖家很诚信"
  }
  ```
- **Response**:
  ```json
  {
    "code": 200,
    "message": "Order reviewed successfully",
    "data": {
      "id": 1,
      "itemId": 1,
      "itemTitle": "iPhone 13 128GB",
      "buyerId": 2,
      "buyerName": "用户2",
      "sellerId": 1,
      "sellerName": "用户1",
      "price": 4999,
      "status": "completed",
      "rating": 5,
      "review": "非常好的商品，卖家很诚信",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  }
  ```

### 4. 资源共享

#### 上传资源
- **Endpoint**: `POST /api/resources`
- **Headers**: `Authorization: Bearer jwt-token`
- **Request Body**:
  ```json
  {
    "title": "计算机网络课件",
    "description": "计算机网络课程课件，包含TCP/IP协议详解",
    "type": "pdf",
    "url": "https://example.com/networking.pdf"
  }
  ```
- **Response**:
  ```json
  {
    "code": 201,
    "message": "Resource created successfully",
    "data": {
      "id": 1,
      "title": "计算机网络课件",
      "description": "计算机网络课程课件，包含TCP/IP协议详解",
      "type": "pdf",
      "url": "https://example.com/networking.pdf",
      "status": "pending",
      "downloadCount": 0,
      "userId": 1,
      "username": "user1",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  }
  ```

#### 下载资源
- **Endpoint**: `GET /api/resources/:id/download`
- **Response**:
  ```json
  {
    "code": 200,
    "message": "Resource downloaded successfully",
    "data": {
      "id": 1,
      "title": "计算机网络课件",
      "description": "计算机网络课程课件，包含TCP/IP协议详解",
      "type": "pdf",
      "url": "https://example.com/networking.pdf",
      "status": "approved",
      "downloadCount": 101,
      "userId": 1,
      "username": "user1",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  }
  ```

### 5. 分类管理

#### 获取分类列表
- **Endpoint**: `GET /api/categories`
- **Response**:
  ```json
  {
    "code": 200,
    "message": "Categories retrieved successfully",
    "data": [
      {
        "id": 1,
        "name": "电子产品",
        "createdAt": "2024-01-01T00:00:00Z",
        "updatedAt": "2024-01-01T00:00:00Z"
      },
      {
        "id": 2,
        "name": "图书教材",
        "createdAt": "2024-01-01T00:00:00Z",
        "updatedAt": "2024-01-01T00:00:00Z"
      }
    ]
  }
  ```

#### 创建分类
- **Endpoint**: `POST /api/categories`
- **Headers**: `Authorization: Bearer jwt-token`
- **Request Body**:
  ```json
  {
    "name": "新分类"
  }
  ```
- **Response**:
  ```json
  {
    "code": 201,
    "message": "Category created successfully",
    "data": {
      "id": 3,
      "name": "新分类",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  }
  ```

## 🐳 Docker 镜像源配置

### 推荐配置

#### 1. Docker 镜像源
- **使用官方 Docker Hub 镜像**（已验证稳定可用）
- **使用 Alpine 版本**：镜像体积小，构建速度快

#### 2. npm 依赖源
- **使用淘宝镜像**（国内访问快）
  ```dockerfile
  RUN npm config set registry https://registry.npmmirror.com
  ```

### 常见问题

**Q: Docker 镜像拉取失败？**
A: 检查网络连接，确保 Docker Desktop 正常运行

**Q: npm install 很慢？**
A: 确保已配置淘宝镜像源：`npm config set registry https://registry.npmmirror.com`

**Q: 数据库连接失败？**
A: 检查 docker-compose.yml 中的数据库配置，确保服务名正确
