import { prisma } from '../utils/database';
import { ItemCreate, ItemUpdate, ItemSearch } from '../interfaces/item';

export class ItemRepository {
  // 创建新物品
  async createItem(itemData: ItemCreate, userId: number) {
    return prisma.item.create({
      data: {
        ...itemData,
        userId,
        status: 'available',
      },
    });
  }

  // 根据 ID 查找物品
  async findItemById(id: number) {
    return prisma.item.findUnique({
      where: { id },
      include: {
        user: true,
        category: true,
      },
    });
  }

  // 根据用户 ID 查找物品列表
  async findItemsByUserId(userId: number, page: number = 1, pageSize: number = 10) {
    const skip = (page - 1) * pageSize;
    return {
      items: await prisma.item.findMany({
        where: { userId },
        include: {
          category: true,
        },
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      total: await prisma.item.count({ where: { userId } }),
    };
  }

  // 多条件搜索物品
  async searchItems(searchParams: ItemSearch) {
    const {
      keyword,
      minPrice,
      maxPrice,
      categoryId,
      condition,
      status,
      page = 1,
      pageSize = 10,
    } = searchParams;

    const skip = (page - 1) * pageSize;

    // 构建查询条件
    const where: any = {};

    if (keyword) {
      where.OR = [
        { title: { contains: keyword } },
        { description: { contains: keyword } },
      ];
    }

    if (minPrice !== undefined) {
      where.price = { ...where.price, gte: minPrice };
    }

    if (maxPrice !== undefined) {
      where.price = { ...where.price, lte: maxPrice };
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (condition) {
      where.condition = condition;
    }

    if (status) {
      where.status = status;
    } else {
      where.status = 'available'; // 默认只显示可用物品
    }

    return {
      items: await prisma.item.findMany({
        where,
        include: {
          user: true,
          category: true,
        },
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      total: await prisma.item.count({ where }),
    };
  }

  // 更新物品
  async updateItem(id: number, itemData: ItemUpdate) {
    return prisma.item.update({
      where: { id },
      data: itemData,
      include: {
        user: true,
        category: true,
      },
    });
  }

  // 下架物品
  async removeItem(id: number) {
    return prisma.item.update({
      where: { id },
      data: { status: 'removed' },
    });
  }

  // 获取所有分类
  async getAllCategories() {
    return prisma.category.findMany();
  }

  // 创建分类（初始化数据用）
  async createCategory(name: string) {
    return prisma.category.create({
      data: { name },
    });
  }
}
