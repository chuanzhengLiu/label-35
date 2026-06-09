import { Router, Request, Response } from 'express';
import { ItemService } from '../services/item.service';
import { ItemCreate, ItemUpdate, ItemSearch } from '../interfaces/item';
import { authenticateToken } from '../middleware/auth';
import { asyncHandler, success, created, requireUserId } from '../utils/handler';
import { AppError } from '../middleware/error';

export class ItemController {
  private itemService: ItemService;

  constructor() {
    this.itemService = new ItemService();
  }

  async createItem(req: Request, res: Response) {
    const userId = requireUserId(req);
    const itemData: ItemCreate = req.body;
    const result = await this.itemService.createItem(itemData, userId);
    created(res, result, 'Item created successfully');
  }

  async getItemById(req: Request, res: Response) {
    const { id } = req.params;
    const result = await this.itemService.getItemById(Number(id));
    success(res, result, 'Item retrieved successfully');
  }

  async getUserItems(req: Request, res: Response) {
    const userId = requireUserId(req);
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const result = await this.itemService.getUserItems(userId, page, pageSize);
    success(res, result, 'User items retrieved successfully');
  }

  async searchItems(req: Request, res: Response) {
    const searchParams: ItemSearch = {
      keyword: req.query.keyword as string,
      minPrice: req.query.minPrice ? Number(req.query.minPrice) : undefined,
      maxPrice: req.query.maxPrice ? Number(req.query.maxPrice) : undefined,
      categoryId: req.query.categoryId ? Number(req.query.categoryId) : undefined,
      condition: req.query.condition as string,
      status: req.query.status as string,
      page: req.query.page ? Number(req.query.page) : undefined,
      pageSize: req.query.pageSize ? Number(req.query.pageSize) : undefined,
    };
    const result = await this.itemService.searchItems(searchParams);
    success(res, result, 'Items searched successfully');
  }

  async updateItem(req: Request, res: Response) {
    const userId = requireUserId(req);
    const { id } = req.params;
    const itemData: ItemUpdate = req.body;
    const result = await this.itemService.updateItem(Number(id), itemData, userId);
    success(res, result, 'Item updated successfully');
  }

  async removeItem(req: Request, res: Response) {
    const userId = requireUserId(req);
    const { id } = req.params;
    await this.itemService.removeItem(Number(id), userId);
    success(res, null, 'Item removed successfully');
  }

  async getAllCategories(req: Request, res: Response) {
    const result = await this.itemService.getAllCategories();
    success(res, result, 'Categories retrieved successfully');
  }

  async createCategory(req: Request, res: Response) {
    const { name } = req.body;
    if (!name) {
      throw new AppError('Category name is required', 400);
    }
    const result = await this.itemService.createCategory(name);
    created(res, result, 'Category created successfully');
  }

  registerRoutes(router: Router) {
    router.post('/items', authenticateToken, asyncHandler(this.createItem.bind(this)));
    router.get('/items/user', authenticateToken, asyncHandler(this.getUserItems.bind(this)));
    router.put('/items/:id', authenticateToken, asyncHandler(this.updateItem.bind(this)));
    router.delete('/items/:id', authenticateToken, asyncHandler(this.removeItem.bind(this)));
    router.post('/categories', authenticateToken, asyncHandler(this.createCategory.bind(this)));

    router.get('/items/:id', asyncHandler(this.getItemById.bind(this)));
    router.get('/items', asyncHandler(this.searchItems.bind(this)));
    router.get('/categories', asyncHandler(this.getAllCategories.bind(this)));
  }
}
