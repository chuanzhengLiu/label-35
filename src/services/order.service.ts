import { OrderRepository } from '../repositories/order.repository';
import { ItemRepository } from '../repositories/item.repository';
import { OrderCreate, OrderPay, OrderReview, OrderResponse, OrderListResponse } from '../interfaces/order';
import { AppError } from '../middleware/error';

export class OrderService {
  private orderRepository: OrderRepository;
  private itemRepository: ItemRepository;

  constructor() {
    this.orderRepository = new OrderRepository();
    this.itemRepository = new ItemRepository();
  }

  // 创建订单
  async createOrder(itemId: number, buyerId: number): Promise<OrderResponse> {
    // 检查物品是否存在
    const item = await this.itemRepository.findItemById(itemId);
    if (!item) {
      throw new AppError('Item not found', 404);
    }

    // 检查物品状态是否可用
    if (item.status !== 'available') {
      throw new AppError('Item is not available', 400);
    }

    // 检查是否是自己的物品
    if (item.userId === buyerId) {
      throw new AppError('Cannot buy your own item', 400);
    }

    // 创建订单
    const order = await this.orderRepository.createOrder(
      itemId,
      buyerId,
      item.userId,
      Number(item.price)
    );

    // 更新物品状态为已售出
    await this.orderRepository.updateItemStatus(itemId, 'sold');

    return this.mapOrderToResponse(order);
  }

  // 获取订单详情
  async getOrderById(id: number): Promise<OrderResponse> {
    const order = await this.getOrderOrThrow(id);
    return this.mapOrderToResponse(order);
  }

  // 获取买家订单列表
  async getBuyerOrders(buyerId: number, page: number = 1, pageSize: number = 10): Promise<OrderListResponse> {
    const { orders, total } = await this.orderRepository.findOrdersByBuyerId(buyerId, page, pageSize);
    return {
      orders: orders.map(order => this.mapOrderToResponse(order)),
      total,
      page,
      pageSize,
    };
  }

  // 获取卖家订单列表
  async getSellerOrders(sellerId: number, page: number = 1, pageSize: number = 10): Promise<OrderListResponse> {
    const { orders, total } = await this.orderRepository.findOrdersBySellerId(sellerId, page, pageSize);
    return {
      orders: orders.map(order => this.mapOrderToResponse(order)),
      total,
      page,
      pageSize,
    };
  }

  // 支付订单（模拟支付确认）
  async payOrder(orderId: number, buyerId: number): Promise<OrderResponse> {
    const order = await this.getOrderAndValidateBuyer(orderId, buyerId);

    // 检查订单状态是否为待支付
    if (order.status !== 'pending') {
      throw new AppError('Order status is not pending', 400);
    }

    // 更新订单状态为已支付
    const updatedOrder = await this.orderRepository.updateOrderStatus(orderId, 'paid');
    return this.mapOrderToResponse({ ...order, ...updatedOrder });
  }

  // 评价订单
  async reviewOrder(orderId: number, buyerId: number, rating: number, review: string): Promise<OrderResponse> {
    const order = await this.getOrderAndValidateBuyer(orderId, buyerId);

    // 检查订单状态是否为已支付
    if (order.status !== 'paid') {
      throw new AppError('Order status is not paid', 400);
    }

    // 检查是否已经评价过
    if (order.rating) {
      throw new AppError('Order already reviewed', 400);
    }

    // 评价订单并更新状态为已完成
    const updatedOrder = await this.orderRepository.reviewOrder(orderId, rating, review);
    return this.mapOrderToResponse({ ...order, ...updatedOrder });
  }

  // 辅助方法：获取订单，不存在则抛出错误
  private async getOrderOrThrow(orderId: number) {
    const order = await this.orderRepository.findOrderById(orderId);
    if (!order) {
      throw new AppError('Order not found', 404);
    }
    return order;
  }

  // 辅助方法：获取订单并验证买家身份
  private async getOrderAndValidateBuyer(orderId: number, buyerId: number) {
    const order = await this.getOrderOrThrow(orderId);
    if (order.buyerId !== buyerId) {
      throw new AppError('Permission denied', 403);
    }
    return order;
  }

  // 辅助方法：将数据库订单对象映射为响应对象
  private mapOrderToResponse(order: any): OrderResponse {
    return {
      id: order.id,
      itemId: order.itemId,
      itemTitle: order.item?.title || '',
      buyerId: order.buyerId,
      buyerName: order.buyer?.name || '',
      sellerId: order.sellerId,
      sellerName: order.seller?.name || '',
      price: Number(order.price),
      status: order.status,
      rating: order.rating,
      review: order.review,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }
}
