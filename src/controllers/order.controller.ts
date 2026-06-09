import { Router, Request, Response } from 'express';
import { OrderService } from '../services/order.service';
import { authenticateToken } from '../middleware/auth';
import { asyncHandler, success, created, requireUserId } from '../utils/handler';

export class OrderController {
  private orderService: OrderService;

  constructor() {
    this.orderService = new OrderService();
  }

  async createOrder(req: Request, res: Response) {
    const userId = requireUserId(req);
    const { itemId } = req.body;
    const result = await this.orderService.createOrder(itemId, userId);
    created(res, result, 'Order created successfully');
  }

  async getOrderById(req: Request, res: Response) {
    const { id } = req.params;
    const result = await this.orderService.getOrderById(Number(id));
    success(res, result, 'Order retrieved successfully');
  }

  async getBuyerOrders(req: Request, res: Response) {
    const userId = requireUserId(req);
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const result = await this.orderService.getBuyerOrders(userId, page, pageSize);
    success(res, result, 'Buyer orders retrieved successfully');
  }

  async getSellerOrders(req: Request, res: Response) {
    const userId = requireUserId(req);
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const result = await this.orderService.getSellerOrders(userId, page, pageSize);
    success(res, result, 'Seller orders retrieved successfully');
  }

  async payOrder(req: Request, res: Response) {
    const userId = requireUserId(req);
    const { orderId } = req.body;
    const result = await this.orderService.payOrder(orderId, userId);
    success(res, result, 'Order paid successfully');
  }

  async reviewOrder(req: Request, res: Response) {
    const userId = requireUserId(req);
    const { orderId, rating, review } = req.body;
    const result = await this.orderService.reviewOrder(orderId, userId, rating, review);
    success(res, result, 'Order reviewed successfully');
  }

  registerRoutes(router: Router) {
    router.post('/orders', authenticateToken, asyncHandler(this.createOrder.bind(this)));
    router.get('/orders/:id', authenticateToken, asyncHandler(this.getOrderById.bind(this)));
    router.get('/orders/buyer', authenticateToken, asyncHandler(this.getBuyerOrders.bind(this)));
    router.get('/orders/seller', authenticateToken, asyncHandler(this.getSellerOrders.bind(this)));
    router.post('/orders/pay', authenticateToken, asyncHandler(this.payOrder.bind(this)));
    router.post('/orders/review', authenticateToken, asyncHandler(this.reviewOrder.bind(this)));
  }
}
