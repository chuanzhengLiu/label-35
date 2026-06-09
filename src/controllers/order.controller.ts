import { Request, Response, Router } from 'express';
import { OrderService } from '../services/order.service';
import { asyncHandler, sendSuccess, sendCreated } from '../utils/response';
import { authenticateToken } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/express';

export class OrderController {
  private orderService: OrderService;

  constructor() {
    this.orderService = new OrderService();
  }

  createOrder = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as AuthenticatedRequest).userId;
    const { itemId } = req.body;
    const result = await this.orderService.createOrder(itemId, userId);
    sendCreated(res, result, 'Order created successfully');
  });

  getOrderById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await this.orderService.getOrderById(Number(id));
    sendSuccess(res, result, 'Order retrieved successfully');
  });

  getBuyerOrders = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as AuthenticatedRequest).userId;
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const result = await this.orderService.getBuyerOrders(userId, page, pageSize);
    sendSuccess(res, result, 'Buyer orders retrieved successfully');
  });

  getSellerOrders = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as AuthenticatedRequest).userId;
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const result = await this.orderService.getSellerOrders(userId, page, pageSize);
    sendSuccess(res, result, 'Seller orders retrieved successfully');
  });

  payOrder = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as AuthenticatedRequest).userId;
    const { orderId } = req.body;
    const result = await this.orderService.payOrder(orderId, userId);
    sendSuccess(res, result, 'Order paid successfully');
  });

  reviewOrder = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as AuthenticatedRequest).userId;
    const { orderId, rating, review } = req.body;
    const result = await this.orderService.reviewOrder(orderId, userId, rating, review);
    sendSuccess(res, result, 'Order reviewed successfully');
  });

  registerRoutes(router: Router) {
    router.post('/orders', authenticateToken, this.createOrder);
    router.get('/orders/:id', authenticateToken, this.getOrderById);
    router.get('/orders/buyer', authenticateToken, this.getBuyerOrders);
    router.get('/orders/seller', authenticateToken, this.getSellerOrders);
    router.post('/orders/pay', authenticateToken, this.payOrder);
    router.post('/orders/review', authenticateToken, this.reviewOrder);
  }
}
