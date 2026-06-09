import { ItemRepository } from '../repositories/item.repository';
import { ItemCreate, ItemUpdate, ItemSearch, ItemResponse, ItemListResponse } from '../interfaces/item';
import { AppError } from '../middleware/error';
import { prisma } from '../utils/database';
import { Prisma } from '@prisma/client';

type ItemWithRelations = Prisma.ItemGetPayload<{
  include: { user: true; category: true };
}>;

export class ItemService {
  private itemRepository: ItemRepository;

  constructor() {
    this.itemRepository = new ItemRepository();
  }

  async createItem(itemData: ItemCreate, userId: number): Promise<ItemResponse> {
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
    return this.mapItemToResponse(item as ItemWithRelations);
  }

  async getItemById(id: number): Promise<ItemResponse> {
    const item = await this.itemRepository.findItemById(id);
    if (!item) {
      throw new AppError('Item not found', 404);
    }
    return this.mapItemToResponse(item);
  }

  async getUserItems(userId: number, page: number = 1, pageSize: number = 10): Promise<ItemListResponse> {
    const { items, total } = await this.itemRepository.findItemsByUserId(userId, page, pageSize);
    return {
      items: items.map(item => this.mapItemToResponse(item as ItemWithRelations)),
      total,
      page,
      pageSize,
    };
  }

  async searchItems(searchParams: ItemSearch): Promise<ItemListResponse> {
    const { items, total } = await this.itemRepository.searchItems(searchParams);
    return {
      items: items.map(item => this.mapItemToResponse(item)),
      total,
      page: searchParams.page || 1,
      pageSize: searchParams.pageSize || 10,
    };
  }

  async updateItem(id: number, itemData: ItemUpdate, userId: number): Promise<ItemResponse> {
    const item = await this.getItemAndVerifyOwnership(id, userId);
    const updatedItem = await this.itemRepository.updateItem(id, itemData);
    return this.mapItemToResponse(updatedItem);
  }

  async removeItem(id: number, userId: number): Promise<void> {
    await this.getItemAndVerifyOwnership(id, userId);
    await this.itemRepository.removeItem(id);
  }

  async getAllCategories() {
    return this.itemRepository.getAllCategories();
  }

  async createCategory(name: string) {
    const existingCategory = await this.itemRepository.getAllCategories();
    if (existingCategory.some(cat => cat.name === name)) {
      throw new AppError('Category already exists', 400);
    }

    return this.itemRepository.createCategory(name);
  }

  private async getItemAndVerifyOwnership(id: number, userId: number): Promise<ItemWithRelations> {
    const item = await this.itemRepository.findItemById(id);
    if (!item) {
      throw new AppError('Item not found', 404);
    }
    if (item.userId !== userId) {
      throw new AppError('Permission denied', 403);
    }
    return item;
  }

  private mapItemToResponse(item: ItemWithRelations): ItemResponse {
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
