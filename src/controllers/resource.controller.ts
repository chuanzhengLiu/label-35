import { Router, Request, Response } from 'express';
import { ResourceService } from '../services/resource.service';
import { ResourceCreate } from '../interfaces/resource';
import { authenticateToken } from '../middleware/auth';
import { asyncHandler, success, created, requireUserId } from '../utils/handler';

export class ResourceController {
  private resourceService: ResourceService;

  constructor() {
    this.resourceService = new ResourceService();
  }

  async createResource(req: Request, res: Response) {
    const userId = requireUserId(req);
    const resourceData: ResourceCreate = req.body;
    const result = await this.resourceService.createResource(resourceData, userId);
    created(res, result, 'Resource created successfully');
  }

  async getResourceById(req: Request, res: Response) {
    const { id } = req.params;
    const result = await this.resourceService.getResourceById(Number(id));
    success(res, result, 'Resource retrieved successfully');
  }

  async getUserResources(req: Request, res: Response) {
    const userId = requireUserId(req);
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const result = await this.resourceService.getUserResources(userId, page, pageSize);
    success(res, result, 'User resources retrieved successfully');
  }

  async getApprovedResources(req: Request, res: Response) {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const result = await this.resourceService.getApprovedResources(page, pageSize);
    success(res, result, 'Approved resources retrieved successfully');
  }

  async getPendingResources(req: Request, res: Response) {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const result = await this.resourceService.getPendingResources(page, pageSize);
    success(res, result, 'Pending resources retrieved successfully');
  }

  async reviewResource(req: Request, res: Response) {
    const { id } = req.params;
    const { status } = req.body;
    const result = await this.resourceService.reviewResource(Number(id), status);
    success(res, result, 'Resource reviewed successfully');
  }

  async downloadResource(req: Request, res: Response) {
    const { id } = req.params;
    const result = await this.resourceService.downloadResource(Number(id));
    success(res, result, 'Resource downloaded successfully');
  }

  registerRoutes(router: Router) {
    router.post('/resources', authenticateToken, asyncHandler(this.createResource.bind(this)));
    router.get('/resources/user', authenticateToken, asyncHandler(this.getUserResources.bind(this)));
    router.post('/resources/:id/review', authenticateToken, asyncHandler(this.reviewResource.bind(this)));

    router.get('/resources/:id', asyncHandler(this.getResourceById.bind(this)));
    router.get('/resources', asyncHandler(this.getApprovedResources.bind(this)));
    router.get('/resources/pending', asyncHandler(this.getPendingResources.bind(this)));
    router.get('/resources/:id/download', asyncHandler(this.downloadResource.bind(this)));
  }
}
