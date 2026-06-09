import { prisma } from '../utils/database';
import { OrderCreate, OrderPay, OrderReview } from '../interfaces/order';

export class OrderRepository {
  // 创建新订单
  async createOrder(itemId: number, buyerId: number, sellerId: number, price: number) {
    return prisma.order.create({
      data: {
        itemId,
        buyerId,
        sellerId,
        price,
        status: 'pending',
      },
    });
  }

  // 根据 ID 查找订单
  async findOrderById(id: number) {
    return prisma.order.findUnique({
      where: { id },
      include: {
        item: true,
        buyer: true,
        seller: true,
      },
    });
  }

  // 根据买家 ID 查找订单列表
  async findOrdersByBuyerId(buyerId: number, page: number = 1, pageSize: number = 10) {
    const skip = (page - 1) * pageSize;
    return {
      orders: await prisma.order.findMany({
        where: { buyerId },
        include: {
          item: true,
          seller: true,
        },
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      total: await prisma.order.count({ where: { buyerId } }),
    };
  }

  // 根据卖家 ID 查找订单列表
  async findOrdersBySellerId(sellerId: number, page: number = 1, pageSize: number = 10) {
    const skip = (page - 1) * pageSize;
    return {
      orders: await prisma.order.findMany({
        where: { sellerId },
        include: {
          item: true,
          buyer: true,
        },
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      total: await prisma.order.count({ where: { sellerId } }),
    };
  }

  // 更新订单状态
  async updateOrderStatus(id: number, status: string) {
    return prisma.order.update({
      where: { id },
      data: { status },
    });
  }

  // 评价订单
  async reviewOrder(id: number, rating: number, review: string) {
    return prisma.order.update({
      where: { id },
      data: {
        rating,
        review,
        status: 'completed',
      },
    });
  }

  // 更新物品状态
  async updateItemStatus(itemId: number, status: string) {
    return prisma.item.update({
      where: { id: itemId },
      data: { status },
    });
  }
}
