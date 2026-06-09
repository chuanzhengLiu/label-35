import { OrderRepository } from '../repositories/order.repository';
import { ItemRepository } from '../repositories/item.repository';
import { OrderResponse, OrderListResponse } from '../interfaces/order';
import { AppError } from '../middleware/error';
import { Prisma } from '@prisma/client';

type OrderWithRelations = Prisma.OrderGetPayload<{
  include: { item: true; buyer: true; seller: true };
}>;

export class OrderService {
  private orderRepository: OrderRepository;
  private itemRepository: ItemRepository;

  constructor() {
    this.orderRepository = new OrderRepository();
    this.itemRepository = new ItemRepository();
  }

  async createOrder(itemId: number, buyerId: number): Promise<OrderResponse> {
    const item = await this.itemRepository.findItemById(itemId);
    if (!item) {
      throw new AppError('Item not found', 404);
    }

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

    return this.mapOrderToResponse(order as OrderWithRelations);
  }

  async getOrderById(id: number): Promise<OrderResponse> {
    const order = await this.getOrderOrThrow(id);
    return this.mapOrderToResponse(order);
  }

  async getBuyerOrders(buyerId: number, page: number = 1, pageSize: number = 10): Promise<OrderListResponse> {
    const { orders, total } = await this.orderRepository.findOrdersByBuyerId(buyerId, page, pageSize);
    return {
      orders: orders.map(order => this.mapOrderToResponse(order as OrderWithRelations)),
      total,
      page,
      pageSize,
    };
  }

  async getSellerOrders(sellerId: number, page: number = 1, pageSize: number = 10): Promise<OrderListResponse> {
    const { orders, total } = await this.orderRepository.findOrdersBySellerId(sellerId, page, pageSize);
    return {
      orders: orders.map(order => this.mapOrderToResponse(order as OrderWithRelations)),
      total,
      page,
      pageSize,
    };
  }

  async payOrder(orderId: number, buyerId: number): Promise<OrderResponse> {
    const order = await this.getOrderAndVerifyBuyer(orderId, buyerId);

    if (order.status !== 'pending') {
      throw new AppError('Order status is not pending', 400);
    }

    const updatedOrder = await this.orderRepository.updateOrderStatus(orderId, 'paid');
    return this.mapOrderToResponse({ ...order, ...updatedOrder } as OrderWithRelations);
  }

  async reviewOrder(orderId: number, buyerId: number, rating: number, review: string): Promise<OrderResponse> {
    const order = await this.getOrderAndVerifyBuyer(orderId, buyerId);

    if (order.status !== 'paid') {
      throw new AppError('Order status is not paid', 400);
    }

    if (order.rating) {
      throw new AppError('Order already reviewed', 400);
    }

    const updatedOrder = await this.orderRepository.reviewOrder(orderId, rating, review);
    return this.mapOrderToResponse({ ...order, ...updatedOrder } as OrderWithRelations);
  }

  private async getOrderOrThrow(id: number): Promise<OrderWithRelations> {
    const order = await this.orderRepository.findOrderById(id);
    if (!order) {
      throw new AppError('Order not found', 404);
    }
    return order;
  }

  private async getOrderAndVerifyBuyer(orderId: number, buyerId: number): Promise<OrderWithRelations> {
    const order = await this.getOrderOrThrow(orderId);
    if (order.buyerId !== buyerId) {
      throw new AppError('Permission denied', 403);
    }
    return order;
  }

  private mapOrderToResponse(order: OrderWithRelations): OrderResponse {
    return {
      id: order.id,
      itemId: order.itemId,
      itemTitle: order.item?.title || '',
      buyerId: order.buyerId,
      buyerName: (order.buyer as any)?.name || '',
      sellerId: order.sellerId,
      sellerName: (order.seller as any)?.name || '',
      price: Number(order.price),
      status: order.status,
      rating: order.rating ?? undefined,
      review: order.review ?? undefined,
      createdAt: order.createdAt,
      updatedAt: order.updatedAt,
    };
  }
}
