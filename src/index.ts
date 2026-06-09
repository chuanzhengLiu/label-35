import express from 'express';
import cors from 'cors';
import { UserController } from './controllers/user.controller';
import { ItemController } from './controllers/item.controller';
import { OrderController } from './controllers/order.controller';
import { ResourceController } from './controllers/resource.controller';
import { errorHandler, notFoundHandler } from './middleware/error';
import { testDatabaseConnection } from './utils/database';

// 初始化 Express 应用
const app = express();
const PORT = process.env.PORT || 8000;

// 配置中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 初始化控制器
const userController = new UserController();
const itemController = new ItemController();
const orderController = new OrderController();
const resourceController = new ResourceController();

// 注册路由
const router = express.Router();
userController.registerRoutes(router);
itemController.registerRoutes(router);
orderController.registerRoutes(router);
resourceController.registerRoutes(router);

// 使用路由
app.use('/api', router);

// 健康检查接口
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Server is running' });
});

// 错误处理中间件
app.use(notFoundHandler);
app.use(errorHandler);

// 启动服务器
async function startServer() {
  try {
    // 测试数据库连接
    await testDatabaseConnection();

    // 启动服务器
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Health check: http://localhost:${PORT}/health`);
      console.log(`API base URL: http://localhost:${PORT}/api`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

// 启动服务器
startServer();
