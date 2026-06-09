import { Request, Response, Router } from 'express';
import { ItemService } from '../services/item.service';
import { ItemCreate, ItemUpdate, ItemSearch } from '../interfaces/item';
import { authenticateToken } from '../middleware/auth';
import { AppError } from '../middleware/error';
import { asyncHandler, success } from '../utils/response';

export class ItemController {
  private itemService: ItemService;

  constructor() {
    this.itemService = new ItemService();
  }

  // 发布物品接口
  createItem = async (req: Request, res: Response) => {
    const itemData: ItemCreate = req.body;
    const result = await this.itemService.createItem(itemData, req.userId);
    success(res, result, 'Item created successfully', 201);
  };

  // 获取物品详情接口
  getItemById = async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await this.itemService.getItemById(Number(id));
    success(res, result, 'Item retrieved successfully');
  };

  // 获取用户发布的物品列表接口
  getUserItems = async (req: Request, res: Response) => {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;

    const result = await this.itemService.getUserItems(req.userId, page, pageSize);
    success(res, result, 'User items retrieved successfully');
  };

  // 搜索物品接口
  searchItems = async (req: Request, res: Response) => {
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
  };

  // 编辑物品接口
  updateItem = async (req: Request, res: Response) => {
    const { id } = req.params;
    const itemData: ItemUpdate = req.body;

    const result = await this.itemService.updateItem(Number(id), itemData, req.userId);
    success(res, result, 'Item updated successfully');
  };

  // 下架物品接口
  removeItem = async (req: Request, res: Response) => {
    const { id } = req.params;

    await this.itemService.removeItem(Number(id), req.userId);
    success(res, null, 'Item removed successfully');
  };

  // 获取所有分类接口
  getAllCategories = async (_req: Request, res: Response) => {
    const result = await this.itemService.getAllCategories();
    success(res, result, 'Categories retrieved successfully');
  };

  // 创建分类接口
  createCategory = async (req: Request, res: Response) => {
    const { name } = req.body;
    if (!name) {
      throw new AppError('Category name is required', 400);
    }

    const result = await this.itemService.createCategory(name);
    success(res, result, 'Category created successfully', 201);
  };

  // 注册路由
  registerRoutes(router: Router) {
    // 需要认证的路由
    router.post('/items', authenticateToken, asyncHandler(this.createItem));
    router.get('/items/user', authenticateToken, asyncHandler(this.getUserItems));
    router.put('/items/:id', authenticateToken, asyncHandler(this.updateItem));
    router.delete('/items/:id', authenticateToken, asyncHandler(this.removeItem));
    router.post('/categories', authenticateToken, asyncHandler(this.createCategory));

    // 公开路由
    router.get('/items/:id', asyncHandler(this.getItemById));
    router.get('/items', asyncHandler(this.searchItems));
    router.get('/categories', asyncHandler(this.getAllCategories));
  }
}
