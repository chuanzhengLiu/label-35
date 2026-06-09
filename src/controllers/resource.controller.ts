import { Request, Response, Router } from 'express';
import { ResourceService } from '../services/resource.service';
import { ResourceCreate } from '../interfaces/resource';
import { asyncHandler, sendSuccess, sendCreated } from '../utils/response';
import { authenticateToken } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/express';

export class ResourceController {
  private resourceService: ResourceService;

  constructor() {
    this.resourceService = new ResourceService();
  }

  createResource = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as AuthenticatedRequest).userId;
    const resourceData: ResourceCreate = req.body;
    const result = await this.resourceService.createResource(resourceData, userId);
    sendCreated(res, result, 'Resource created successfully');
  });

  getResourceById = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await this.resourceService.getResourceById(Number(id));
    sendSuccess(res, result, 'Resource retrieved successfully');
  });

  getUserResources = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as AuthenticatedRequest).userId;
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const result = await this.resourceService.getUserResources(userId, page, pageSize);
    sendSuccess(res, result, 'User resources retrieved successfully');
  });

  getApprovedResources = asyncHandler(async (req: Request, res: Response) => {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const result = await this.resourceService.getApprovedResources(page, pageSize);
    sendSuccess(res, result, 'Approved resources retrieved successfully');
  });

  getPendingResources = asyncHandler(async (req: Request, res: Response) => {
    const page = Number(req.query.page) || 1;
    const pageSize = Number(req.query.pageSize) || 10;
    const result = await this.resourceService.getPendingResources(page, pageSize);
    sendSuccess(res, result, 'Pending resources retrieved successfully');
  });

  reviewResource = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const { status } = req.body;
    const result = await this.resourceService.reviewResource(Number(id), status);
    sendSuccess(res, result, 'Resource reviewed successfully');
  });

  downloadResource = asyncHandler(async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await this.resourceService.downloadResource(Number(id));
    sendSuccess(res, result, 'Resource downloaded successfully');
  });

  registerRoutes(router: Router) {
    router.post('/resources', authenticateToken, this.createResource);
    router.get('/resources/user', authenticateToken, this.getUserResources);
    router.post('/resources/:id/review', authenticateToken, this.reviewResource);

    router.get('/resources/:id', this.getResourceById);
    router.get('/resources', this.getApprovedResources);
    router.get('/resources/pending', this.getPendingResources);
    router.get('/resources/:id/download', this.downloadResource);
  }
}
