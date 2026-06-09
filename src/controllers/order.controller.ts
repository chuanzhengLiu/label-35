import { Request, Response, NextFunction } from 'express';
import { OrderService } from '../services/order.service';
import { authenticateToken } from '../middleware/auth';
import { asyncHandler, successResponse } from '../utils/controller';

export class OrderController {
  private orderService: OrderService;

  constructor() {
    this.orderService = new OrderService();
  }

  // 创建订单接口
  createOrder = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.userId!;
    const { itemId } = req.body;
    const result = await this.orderService.createOrder(itemId, userId);
    successResponse(res, result, 'Order created successfully', 201);
  });

  // 获取订单详情接口
  getOrderById = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const result = await this.orderService.getOrderById(Number(id));
    successResponse(res, result, 'Order retrieved successfully');
  });

  // 获取买家订单列表接口
  getBuyerOrders = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.userId!;
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const result = await this.orderService.getBuyerOrders(userId, page, pageSize);
    successResponse(res, result, 'Buyer orders retrieved successfully');
  });

  // 获取卖家订单列表接口
  getSellerOrders = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.userId!;
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const result = await this.orderService.getSellerOrders(userId, page, pageSize);
    successResponse(res, result, 'Seller orders retrieved successfully');
  });

  // 支付订单接口（模拟支付确认）
  payOrder = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.userId!;
    const { orderId } = req.body;
    const result = await this.orderService.payOrder(orderId, userId);
    successResponse(res, result, 'Order paid successfully');
  });

  // 评价订单接口
  reviewOrder = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.userId!;
    const { orderId, rating, review } = req.body;
    const result = await this.orderService.reviewOrder(orderId, userId, rating, review);
    successResponse(res, result, 'Order reviewed successfully');
  });

  // 注册路由
  registerRoutes(router: any) {
    // 所有订单相关路由都需要认证
    router.post('/orders', authenticateToken, this.createOrder.bind(this));
    router.get('/orders/:id', authenticateToken, this.getOrderById.bind(this));
    router.get('/orders/buyer', authenticateToken, this.getBuyerOrders.bind(this));
    router.get('/orders/seller', authenticateToken, this.getSellerOrders.bind(this));
    router.post('/orders/pay', authenticateToken, this.payOrder.bind(this));
    router.post('/orders/review', authenticateToken, this.reviewOrder.bind(this));
  }
}
