import { Request, Response } from 'express';
import { ResourceService } from '../services/resource.service';
import { ResourceCreate, ResourceUpdate } from '../interfaces/resource';
import { StandardResponse } from '../interfaces/response';
import { authenticateToken } from '../middleware/auth';

export class ResourceController {
  private resourceService: ResourceService;

  constructor() {
    this.resourceService = new ResourceService();
  }

  // 上传资源接口
  async createResource(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const resourceData: ResourceCreate = req.body;
      const result = await this.resourceService.createResource(resourceData, userId);

      const response: StandardResponse<typeof result> = {
        code: 201,
        message: 'Resource created successfully',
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

  // 获取资源详情接口
  async getResourceById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await this.resourceService.getResourceById(Number(id));

      const response: StandardResponse<typeof result> = {
        code: 200,
        message: 'Resource retrieved successfully',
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

  // 获取用户上传的资源列表接口
  async getUserResources(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const page = Number(req.query.page) || 1;
      const pageSize = Number(req.query.pageSize) || 10;

      const result = await this.resourceService.getUserResources(userId, page, pageSize);

      const response: StandardResponse<typeof result> = {
        code: 200,
        message: 'User resources retrieved successfully',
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

  // 获取已审核通过的资源列表接口
  async getApprovedResources(req: Request, res: Response) {
    try {
      const page = Number(req.query.page) || 1;
      const pageSize = Number(req.query.pageSize) || 10;

      const result = await this.resourceService.getApprovedResources(page, pageSize);

      const response: StandardResponse<typeof result> = {
        code: 200,
        message: 'Approved resources retrieved successfully',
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

  // 获取待审核的资源列表接口
  async getPendingResources(req: Request, res: Response) {
    try {
      const page = Number(req.query.page) || 1;
      const pageSize = Number(req.query.pageSize) || 10;

      const result = await this.resourceService.getPendingResources(page, pageSize);

      const response: StandardResponse<typeof result> = {
        code: 200,
        message: 'Pending resources retrieved successfully',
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

  // 审核资源接口
  async reviewResource(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const result = await this.resourceService.reviewResource(Number(id), status);

      const response: StandardResponse<typeof result> = {
        code: 200,
        message: 'Resource reviewed successfully',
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

  // 下载资源接口（增加下载次数）
  async downloadResource(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const result = await this.resourceService.downloadResource(Number(id));

      const response: StandardResponse<typeof result> = {
        code: 200,
        message: 'Resource downloaded successfully',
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

  // 注册路由
  registerRoutes(router: any) {
    // 需要认证的路由
    router.post('/resources', authenticateToken, this.createResource.bind(this));
    router.get('/resources/user', authenticateToken, this.getUserResources.bind(this));
    router.post('/resources/:id/review', authenticateToken, this.reviewResource.bind(this));

    // 公开路由
    router.get('/resources/:id', this.getResourceById.bind(this));
    router.get('/resources', this.getApprovedResources.bind(this));
    router.get('/resources/pending', this.getPendingResources.bind(this));
    router.get('/resources/:id/download', this.downloadResource.bind(this));
  }
}
