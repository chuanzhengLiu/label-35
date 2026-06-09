import { Request, Response } from 'express';
import { OrderService } from '../services/order.service';
import { OrderCreate, OrderPay, OrderReview } from '../interfaces/order';
import { StandardResponse } from '../interfaces/response';
import { authenticateToken } from '../middleware/auth';

export class OrderController {
  private orderService: OrderService;

  constructor() {
    this.orderService = new OrderService();
  }

  // 创建订单接口
  async createOrder(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const { itemId } = req.body;
      const result = await this.orderService.createOrder(itemId, userId);

      const response: StandardResponse<typeof result> = {
        code: 201,
        message: 'Order created successfully',
        data: result,
      };

      res.status(201).json(response);
    } catch (error: any) {
      const response: StandardResponse<null> = {
        code: error.statusCode || 500,
        message: error.message || 'Internal Server Error',
        data: null,
      };

      res.status(error.statusCode || 500).json(response);
    }
  }

  // 获取订单详情接口
  async getOrderById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await this.orderService.getOrderById(Number(id));

      const response: StandardResponse<typeof result> = {
        code: 200,
        message: 'Order retrieved successfully',
        data: result,
      };

      res.status(200).json(response);
    } catch (error: any) {
      const response: StandardResponse<null> = {
        code: error.statusCode || 500,
        message: error.message || 'Internal Server Error',
        data: null,
      };

      res.status(error.statusCode || 500).json(response);
    }
  }

  // 获取买家订单列表接口
  async getBuyerOrders(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const page = Number(req.query.page) || 1;
      const pageSize = Number(req.query.pageSize) || 10;

      const result = await this.orderService.getBuyerOrders(userId, page, pageSize);

      const response: StandardResponse<typeof result> = {
        code: 200,
        message: 'Buyer orders retrieved successfully',
        data: result,
      };

      res.status(200).json(response);
    } catch (error: any) {
      const response: StandardResponse<null> = {
        code: error.statusCode || 500,
        message: error.message || 'Internal Server Error',
        data: null,
      };

      res.status(error.statusCode || 500).json(response);
    }
  }

  // 获取卖家订单列表接口
  async getSellerOrders(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const page = Number(req.query.page) || 1;
      const pageSize = Number(req.query.pageSize) || 10;

      const result = await this.orderService.getSellerOrders(userId, page, pageSize);

      const response: StandardResponse<typeof result> = {
        code: 200,
        message: 'Seller orders retrieved successfully',
        data: result,
      };

      res.status(200).json(response);
    } catch (error: any) {
      const response: StandardResponse<null> = {
        code: error.statusCode || 500,
        message: error.message || 'Internal Server Error',
        data: null,
      };

      res.status(error.statusCode || 500).json(response);
    }
  }

  // 支付订单接口（模拟支付确认）
  async payOrder(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const { orderId } = req.body;
      const result = await this.orderService.payOrder(orderId, userId);

      const response: StandardResponse<typeof result> = {
        code: 200,
        message: 'Order paid successfully',
        data: result,
      };

      res.status(200).json(response);
    } catch (error: any) {
      const response: StandardResponse<null> = {
        code: error.statusCode || 500,
        message: error.message || 'Internal Server Error',
        data: null,
      };

      res.status(error.statusCode || 500).json(response);
    }
  }

  // 评价订单接口
  async reviewOrder(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const { orderId, rating, review } = req.body;
      const result = await this.orderService.reviewOrder(orderId, userId, rating, review);

      const response: StandardResponse<typeof result> = {
        code: 200,
        message: 'Order reviewed successfully',
        data: result,
      };

      res.status(200).json(response);
    } catch (error: any) {
      const response: StandardResponse<null> = {
        code: error.statusCode || 500,
        message: error.message || 'Internal Server Error',
        data: null,
      };

      res.status(error.statusCode || 500).json(response);
    }
  }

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
