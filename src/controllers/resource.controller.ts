import { Request, Response, Router } from 'express';
import { ResourceService } from '../services/resource.service';
import { ResourceCreate } from '../interfaces/resource';
import { authenticateToken } from '../middleware/auth';
import { asyncHandler, success } from '../utils/response';

export class ResourceController {
  private resourceService: ResourceService;

  constructor() {
    this.resourceService = new ResourceService();
  }

  // 上传资源接口
  createResource = async (req: Request, res: Response) => {
    const resourceData: ResourceCreate = req.body;
    const result = await this.resourceService.createResource(resourceData, req.userId);
    success(res, result, 'Resource created successfully', 201);
  };

  // 获取资源详情接口
  getResourceById = async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await this.resourceService.getResourceById(Number(id));
    success(res, result, 'Resource retrieved successfully');
  };

  // 获取用户上传的资源列表接口
  getUserResources = async (req: Request, res: Response) => {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;

    const result = await this.resourceService.getUserResources(req.userId, page, pageSize);
    success(res, result, 'User resources retrieved successfully');
  };

  // 获取已审核通过的资源列表接口
  getApprovedResources = async (req: Request, res: Response) => {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;

    const result = await this.resourceService.getApprovedResources(page, pageSize);
    success(res, result, 'Approved resources retrieved successfully');
  };

  // 获取待审核的资源列表接口
  getPendingResources = async (req: Request, res: Response) => {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;

    const result = await this.resourceService.getPendingResources(page, pageSize);
    success(res, result, 'Pending resources retrieved successfully');
  };

  // 审核资源接口
  reviewResource = async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;
    const result = await this.resourceService.reviewResource(Number(id), status);
    success(res, result, 'Resource reviewed successfully');
  };

  // 下载资源接口（增加下载次数）
  downloadResource = async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await this.resourceService.downloadResource(Number(id));
    success(res, result, 'Resource downloaded successfully');
  };

  // 注册路由
  registerRoutes(router: Router) {
    // 需要认证的路由
    router.post('/resources', authenticateToken, asyncHandler(this.createResource));
    router.get('/resources/user', authenticateToken, asyncHandler(this.getUserResources));
    router.post('/resources/:id/review', authenticateToken, asyncHandler(this.reviewResource));

    // 公开路由
    router.get('/resources/:id', asyncHandler(this.getResourceById));
    router.get('/resources', asyncHandler(this.getApprovedResources));
    router.get('/resources/pending', asyncHandler(this.getPendingResources));
    router.get('/resources/:id/download', asyncHandler(this.downloadResource));
  }
}
