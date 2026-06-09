import { Request, Response, NextFunction } from 'express';
import { ResourceService } from '../services/resource.service';
import { authenticateToken } from '../middleware/auth';
import { asyncHandler, successResponse } from '../utils/controller';

export class ResourceController {
  private resourceService: ResourceService;

  constructor() {
    this.resourceService = new ResourceService();
  }

  // 上传资源接口
  createResource = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.userId!;
    const resourceData = req.body;
    const result = await this.resourceService.createResource(resourceData, userId);
    successResponse(res, result, 'Resource created successfully', 201);
  });

  // 获取资源详情接口
  getResourceById = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const result = await this.resourceService.getResourceById(Number(id));
    successResponse(res, result, 'Resource retrieved successfully');
  });

  // 获取用户上传的资源列表接口
  getUserResources = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.userId!;
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const result = await this.resourceService.getUserResources(userId, page, pageSize);
    successResponse(res, result, 'User resources retrieved successfully');
  });

  // 获取已审核通过的资源列表接口
  getApprovedResources = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const result = await this.resourceService.getApprovedResources(page, pageSize);
    successResponse(res, result, 'Approved resources retrieved successfully');
  });

  // 获取待审核的资源列表接口
  getPendingResources = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const result = await this.resourceService.getPendingResources(page, pageSize);
    successResponse(res, result, 'Pending resources retrieved successfully');
  });

  // 审核资源接口
  reviewResource = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const { status } = req.body;
    const result = await this.resourceService.reviewResource(Number(id), status);
    successResponse(res, result, 'Resource reviewed successfully');
  });

  // 下载资源接口（增加下载次数）
  downloadResource = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const { id } = req.params;
    const result = await this.resourceService.downloadResource(Number(id));
    successResponse(res, result, 'Resource downloaded successfully');
  });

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
