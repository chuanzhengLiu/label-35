import { Request, Response, NextFunction } from 'express';
import { ItemService } from '../services/item.service';
import { ItemCreate, ItemUpdate, ItemSearch } from '../interfaces/item';
import { authenticateToken } from '../middleware/auth';
import { asyncHandler, successResponse } from '../utils/controller';
import { AppError } from '../middleware/error';

export class ItemController {
  private itemService: ItemService;

  constructor() {
    this.itemService = new ItemService();
  }

  // 发布物品接口
  createItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.userId!;
    const itemData: ItemCreate = req.body;
    const result = await this.itemService.createItem(itemData, userId);
    successResponse(res, result, 'Item created successfully', 201);
  });

  // 获取物品详情接口
  getItemById = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const result = await this.itemService.getItemById(Number(id));
    successResponse(res, result, 'Item retrieved successfully');
  });

  // 获取用户发布的物品列表接口
  getUserItems = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.userId!;
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const result = await this.itemService.getUserItems(userId, page, pageSize);
    successResponse(res, result, 'User items retrieved successfully');
  });

  // 搜索物品接口
  searchItems = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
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
    successResponse(res, result, 'Items searched successfully');
  });

  // 编辑物品接口
  updateItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.userId!;
    const { id } = req.params;
    const itemData: ItemUpdate = req.body;
    const result = await this.itemService.updateItem(Number(id), itemData, userId);
    successResponse(res, result, 'Item updated successfully');
  });

  // 下架物品接口
  removeItem = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.userId!;
    const { id } = req.params;
    await this.itemService.removeItem(Number(id), userId);
    successResponse(res, null, 'Item removed successfully');
  });

  // 获取所有分类接口
  getAllCategories = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const result = await this.itemService.getAllCategories();
    successResponse(res, result, 'Categories retrieved successfully');
  });

  // 创建分类接口
  createCategory = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { name } = req.body;
    if (!name) {
      throw new AppError('Category name is required', 400);
    }
    const result = await this.itemService.createCategory(name);
    successResponse(res, result, 'Category created successfully', 201);
  });

  // 注册路由
  registerRoutes(router: any) {
    // 需要认证的路由
    router.post('/items', authenticateToken, this.createItem.bind(this));
    router.get('/items/user', authenticateToken, this.getUserItems.bind(this));
    router.put('/items/:id', authenticateToken, this.updateItem.bind(this));
    router.delete('/items/:id', authenticateToken, this.removeItem.bind(this));
    router.post('/categories', authenticateToken, this.createCategory.bind(this));

    // 公开路由
    router.get('/items/:id', this.getItemById.bind(this));
    router.get('/items', this.searchItems.bind(this));
    router.get('/categories', this.getAllCategories.bind(this));
  }
}
