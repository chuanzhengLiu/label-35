import { ItemRepository } from '../repositories/item.repository';
import { ItemCreate, ItemUpdate, ItemSearch, ItemResponse, ItemListResponse } from '../interfaces/item';
import { AppError } from '../middleware/error';
import { prisma } from '../utils/database';

export class ItemService {
  private itemRepository: ItemRepository;

  constructor() {
    this.itemRepository = new ItemRepository();
  }

  // 发布物品
  async createItem(itemData: ItemCreate, userId: number): Promise<ItemResponse> {
    // 检查分类是否存在
    if (!itemData.categoryId) {
      throw new AppError('Category ID is required', 400);
    }
    
    const category = await prisma.category.findUnique({
      where: { id: itemData.categoryId }
    });
    
    if (!category) {
      throw new AppError('Category not found', 400);
    }
    
    const item = await this.itemRepository.createItem(itemData, userId);
    return this.mapItemToResponse(item);
  }

  // 获取物品详情
  async getItemById(id: number): Promise<ItemResponse> {
    const item = await this.itemRepository.findItemById(id);
    if (!item) {
      throw new AppError('Item not found', 404);
    }
    return this.mapItemToResponse(item);
  }

  // 获取用户发布的物品列表
  async getUserItems(userId: number, page: number = 1, pageSize: number = 10): Promise<ItemListResponse> {
    const { items, total } = await this.itemRepository.findItemsByUserId(userId, page, pageSize);
    return {
      items: items.map(item => this.mapItemToResponse(item)),
      total,
      page,
      pageSize,
    };
  }

  // 多条件搜索物品
  async searchItems(searchParams: ItemSearch): Promise<ItemListResponse> {
    const { items, total } = await this.itemRepository.searchItems(searchParams);
    return {
      items: items.map(item => this.mapItemToResponse(item)),
      total,
      page: searchParams.page || 1,
      pageSize: searchParams.pageSize || 10,
    };
  }

  // 编辑物品
  async updateItem(id: number, itemData: ItemUpdate, userId: number): Promise<ItemResponse> {
    const item = await this.itemRepository.findItemById(id);
    if (!item) {
      throw new AppError('Item not found', 404);
    }

    // 检查是否是物品的所有者
    if (item.userId !== userId) {
      throw new AppError('Permission denied', 403);
    }

    const updatedItem = await this.itemRepository.updateItem(id, itemData);
    return this.mapItemToResponse(updatedItem);
  }

  // 下架物品
  async removeItem(id: number, userId: number): Promise<void> {
    const item = await this.itemRepository.findItemById(id);
    if (!item) {
      throw new AppError('Item not found', 404);
    }

    // 检查是否是物品的所有者
    if (item.userId !== userId) {
      throw new AppError('Permission denied', 403);
    }

    await this.itemRepository.removeItem(id);
  }

  // 获取所有分类
  async getAllCategories() {
    return this.itemRepository.getAllCategories();
  }

  // 创建分类
  async createCategory(name: string) {
    // 检查分类是否已存在
    const existingCategory = await this.itemRepository.getAllCategories();
    if (existingCategory.some(cat => cat.name === name)) {
      throw new AppError('Category already exists', 400);
    }
    
    return this.itemRepository.createCategory(name);
  }

  // 辅助方法：将数据库物品对象映射为响应对象
  private mapItemToResponse(item: any): ItemResponse {
    return {
      id: item.id,
      title: item.title,
      description: item.description,
      price: Number(item.price),
      condition: item.condition,
      status: item.status,
      userId: item.userId,
      categoryId: item.categoryId,
      categoryName: item.category?.name || '',
      username: item.user?.username || '',
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    };
  }
}
