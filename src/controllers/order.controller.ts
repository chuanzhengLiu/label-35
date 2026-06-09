import { Request, Response, Router } from 'express';
import { OrderService } from '../services/order.service';
import { authenticateToken } from '../middleware/auth';
import { asyncHandler, success } from '../utils/response';

export class OrderController {
  private orderService: OrderService;

  constructor() {
    this.orderService = new OrderService();
  }

  // 创建订单接口
  createOrder = async (req: Request, res: Response) => {
    const { itemId } = req.body;
    const result = await this.orderService.createOrder(itemId, req.userId);
    success(res, result, 'Order created successfully', 201);
  };

  // 获取订单详情接口
  getOrderById = async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await this.orderService.getOrderById(Number(id));
    success(res, result, 'Order retrieved successfully');
  };

  // 获取买家订单列表接口
  getBuyerOrders = async (req: Request, res: Response) => {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;

    const result = await this.orderService.getBuyerOrders(req.userId, page, pageSize);
    success(res, result, 'Buyer orders retrieved successfully');
  };

  // 获取卖家订单列表接口
  getSellerOrders = async (req: Request, res: Response) => {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;

    const result = await this.orderService.getSellerOrders(req.userId, page, pageSize);
    success(res, result, 'Seller orders retrieved successfully');
  };

  // 支付订单接口（模拟支付确认）
  payOrder = async (req: Request, res: Response) => {
    const { orderId } = req.body;
    const result = await this.orderService.payOrder(orderId, req.userId);
    success(res, result, 'Order paid successfully');
  };

  // 评价订单接口
  reviewOrder = async (req: Request, res: Response) => {
    const { orderId, rating, review } = req.body;
    const result = await this.orderService.reviewOrder(orderId, req.userId, rating, review);
    success(res, result, 'Order reviewed successfully');
  };

  // 注册路由
  registerRoutes(router: Router) {
    // 所有订单相关路由都需要认证
    router.post('/orders', authenticateToken, asyncHandler(this.createOrder));
    router.get('/orders/:id', authenticateToken, asyncHandler(this.getOrderById));
    router.get('/orders/buyer', authenticateToken, asyncHandler(this.getBuyerOrders));
    router.get('/orders/seller', authenticateToken, asyncHandler(this.getSellerOrders));
    router.post('/orders/pay', authenticateToken, asyncHandler(this.payOrder));
    router.post('/orders/review', authenticateToken, asyncHandler(this.reviewOrder));
  }
}
