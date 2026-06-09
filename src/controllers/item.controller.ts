import { Request, Response } from 'express';
import { ItemService } from '../services/item.service';
import { ItemCreate, ItemUpdate, ItemSearch } from '../interfaces/item';
import { StandardResponse } from '../interfaces/response';
import { authenticateToken } from '../middleware/auth';

export class ItemController {
  private itemService: ItemService;

  constructor() {
    this.itemService = new ItemService();
  }

  // 发布物品接口
  async createItem(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const itemData: ItemCreate = req.body;
      const result = await this.itemService.createItem(itemData, userId);

      const response: StandardResponse<typeof result> = {
        code: 201,
        message: 'Item created successfully',
        data: result,
      };

      res.status(201).json(response);
    } catch (error: any) {
      const response: StandardResponse<null> = {
        code: error.statusCode || 500,
        message: error.message || 'Internal Server Error',
        data: null,
      };

      res.status(error.statusCode || 500).json(response);
    }
  }

  // 获取物品详情接口
  async getItemById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await this.itemService.getItemById(Number(id));

      const response: StandardResponse<typeof result> = {
        code: 200,
        message: 'Item retrieved successfully',
        data: result,
      };

      res.status(200).json(response);
    } catch (error: any) {
      const response: StandardResponse<null> = {
        code: error.statusCode || 500,
        message: error.message || 'Internal Server Error',
        data: null,
      };

      res.status(error.statusCode || 500).json(response);
    }
  }

  // 获取用户发布的物品列表接口
  async getUserItems(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const page = Number(req.query.page) || 1;
      const pageSize = Number(req.query.pageSize) || 10;

      const result = await this.itemService.getUserItems(userId, page, pageSize);

      const response: StandardResponse<typeof result> = {
        code: 200,
        message: 'User items retrieved successfully',
        data: result,
      };

      res.status(200).json(response);
    } catch (error: any) {
      const response: StandardResponse<null> = {
        code: error.statusCode || 500,
        message: error.message || 'Internal Server Error',
        data: null,
      };

      res.status(error.statusCode || 500).json(response);
    }
  }

  // 搜索物品接口
  async searchItems(req: Request, res: Response) {
    try {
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

      const response: StandardResponse<typeof result> = {
        code: 200,
        message: 'Items searched successfully',
        data: result,
      };

      res.status(200).json(response);
    } catch (error: any) {
      const response: StandardResponse<null> = {
        code: error.statusCode || 500,
        message: error.message || 'Internal Server Error',
        data: null,
      };

      res.status(error.statusCode || 500).json(response);
    }
  }

  // 编辑物品接口
  async updateItem(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const { id } = req.params;
      const itemData: ItemUpdate = req.body;

      const result = await this.itemService.updateItem(Number(id), itemData, userId);

      const response: StandardResponse<typeof result> = {
        code: 200,
        message: 'Item updated successfully',
        data: result,
      };

      res.status(200).json(response);
    } catch (error: any) {
      const response: StandardResponse<null> = {
        code: error.statusCode || 500,
        message: error.message || 'Internal Server Error',
        data: null,
      };

      res.status(error.statusCode || 500).json(response);
    }
  }

  // 下架物品接口
  async removeItem(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const { id } = req.params;

      await this.itemService.removeItem(Number(id), userId);

      const response: StandardResponse<null> = {
        code: 200,
        message: 'Item removed successfully',
        data: null,
      };

      res.status(200).json(response);
    } catch (error: any) {
      const response: StandardResponse<null> = {
        code: error.statusCode || 500,
        message: error.message || 'Internal Server Error',
        data: null,
      };

      res.status(error.statusCode || 500).json(response);
    }
  }

  // 获取所有分类接口
  async getAllCategories(req: Request, res: Response) {
    try {
      const result = await this.itemService.getAllCategories();

      const response: StandardResponse<typeof result> = {
        code: 200,
        message: 'Categories retrieved successfully',
        data: result,
      };

      res.status(200).json(response);
    } catch (error: any) {
      const response: StandardResponse<null> = {
        code: error.statusCode || 500,
        message: error.message || 'Internal Server Error',
        data: null,
      };

      res.status(error.statusCode || 500).json(response);
    }
  }

  // 创建分类接口
  async createCategory(req: Request, res: Response) {
    try {
      const { name } = req.body;
      if (!name) {
        const response: StandardResponse<null> = {
          code: 400,
          message: 'Category name is required',
          data: null,
        };
        return res.status(400).json(response);
      }

      const result = await this.itemService.createCategory(name);

      const response: StandardResponse<typeof result> = {
        code: 201,
        message: 'Category created successfully',
        data: result,
      };

      res.status(201).json(response);
    } catch (error: any) {
      const response: StandardResponse<null> = {
        code: error.statusCode || 500,
        message: error.message || 'Internal Server Error',
        data: null,
      };

      res.status(error.statusCode || 500).json(response);
    }
  }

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
