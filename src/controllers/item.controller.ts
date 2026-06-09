import { Request, Response, Router } from 'express';
import { ItemService } from '../services/item.service';
import { ItemCreate, ItemUpdate, ItemSearch } from '../interfaces/item';
import { asyncHandler, sendSuccess, sendCreated } from '../utils/response';
import { authenticateToken } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/express';
import { AppError } from '../middleware/error';

export class ItemController {
  private itemService: ItemService;

  constructor() {
    this.itemService = new ItemService();
  }

  createItem = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as AuthenticatedRequest).userId;
    const itemData: ItemCreate = req.body;
    const result = await this.itemService.createItem(itemData, userId);
    sendCreated(res, result, 'Item created successfully');
  });

  getItemById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await this.itemService.getItemById(Number(id));
    sendSuccess(res, result, 'Item retrieved successfully');
  });

  getUserItems = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as AuthenticatedRequest).userId;
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const result = await this.itemService.getUserItems(userId, page, pageSize);
    sendSuccess(res, result, 'User items retrieved successfully');
  });

  searchItems = asyncHandler(async (req: Request, res: Response) => {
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
    sendSuccess(res, result, 'Items searched successfully');
  });

  updateItem = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as AuthenticatedRequest).userId;
    const { id } = req.params;
    const itemData: ItemUpdate = req.body;
    const result = await this.itemService.updateItem(Number(id), itemData, userId);
    sendSuccess(res, result, 'Item updated successfully');
  });

  removeItem = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as AuthenticatedRequest).userId;
    const { id } = req.params;
    await this.itemService.removeItem(Number(id), userId);
    sendSuccess(res, null, 'Item removed successfully');
  });

  getAllCategories = asyncHandler(async (req: Request, res: Response) => {
    const result = await this.itemService.getAllCategories();
    sendSuccess(res, result, 'Categories retrieved successfully');
  });

  createCategory = asyncHandler(async (req: Request, res: Response) => {
    const { name } = req.body;
    if (!name) {
      throw new AppError('Category name is required', 400);
    }
    const result = await this.itemService.createCategory(name);
    sendCreated(res, result, 'Category created successfully');
  });

  registerRoutes(router: Router) {
    router.post('/items', authenticateToken, this.createItem);
    router.get('/items/user', authenticateToken, this.getUserItems);
    router.put('/items/:id', authenticateToken, this.updateItem);
    router.delete('/items/:id', authenticateToken, this.removeItem);
    router.post('/categories', authenticateToken, this.createCategory);

    router.get('/items/:id', this.getItemById);
    router.get('/items', this.searchItems);
    router.get('/categories', this.getAllCategories);
  }
}
