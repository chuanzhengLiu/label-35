import { OrderRepository } from '../repositories/order.repository';
import { ItemRepository } from '../repositories/item.repository';
import { OrderResponse, OrderListResponse } from '../interfaces/order';
import { AppError } from '../middleware/error';
import { assertFound } from '../utils/service';

export class OrderService {
  private orderRepository: OrderRepository;
  private itemRepository: ItemRepository;

  constructor() {
    this.orderRepository = new OrderRepository();
    this.itemRepository = new ItemRepository();
  }

  async createOrder(itemId: number, buyerId: number): Promise<OrderResponse> {
    const item = assertFound(await this.itemRepository.findItemById(itemId), 'Item not found');

    if (item.status !== 'available') {
      throw new AppError('Item is not available', 400);
    }

    if (item.userId === buyerId) {
      throw new AppError('Cannot buy your own item', 400);
    }

    const order = await this.orderRepository.createOrder(
      itemId,
      buyerId,
      item.userId,
      Number(item.price)
    );

    await this.orderRepository.updateItemStatus(itemId, 'sold');

    return this.mapOrderToResponse(order);
  }

  async getOrderById(id: number): Promise<OrderResponse> {
    const order = assertFound(await this.orderRepository.findOrderById(id), 'Order not found');
    return this.mapOrderToResponse(order);
  }

  async getBuyerOrders(buyerId: number, page: number = 1, pageSize: number = 10): Promise<OrderListResponse> {
    const { orders, total } = await this.orderRepository.findOrdersByBuyerId(buyerId, page, pageSize);
    return {
      orders: orders.map(order => this.mapOrderToResponse(order)),
      total,
      page,
      pageSize,
    };
  }

  async getSellerOrders(sellerId: number, page: number = 1, pageSize: number = 10): Promise<OrderListResponse> {
    const { orders, total } = await this.orderRepository.findOrdersBySellerId(sellerId, page, pageSize);
    return {
      orders: orders.map(order => this.mapOrderToResponse(order)),
      total,
      page,
      pageSize,
    };
  }

  async payOrder(orderId: number, buyerId: number): Promise<OrderResponse> {
    const order = assertFound(await this.orderRepository.findOrderById(orderId), 'Order not found');

    if (order.buyerId !== buyerId) {
      throw new AppError('Permission denied', 403);
    }

    if (order.status !== 'pending') {
      throw new AppError('Order status is not pending', 400);
    }

    const updatedOrder = await this.orderRepository.updateOrderStatus(orderId, 'paid');
    return this.mapOrderToResponse({ ...order, ...updatedOrder });
  }

  async reviewOrder(orderId: number, buyerId: number, rating: number, review: string): Promise<OrderResponse> {
    const order = assertFound(await this.orderRepository.findOrderById(orderId), 'Order not found');

    if (order.buyerId !== buyerId) {
      throw new AppError('Permission denied', 403);
    }

    if (order.status !== 'paid') {
      throw new AppError('Order status is not paid', 400);
    }

    if (order.rating) {
      throw new AppError('Order already reviewed', 400);
    }

    const updatedOrder = await this.orderRepository.reviewOrder(orderId, rating, review);
    return this.mapOrderToResponse({ ...order, ...updatedOrder });
  }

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
