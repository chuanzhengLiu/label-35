import { ResourceRepository } from '../repositories/resource.repository';
import { ResourceCreate, ResourceUpdate, ResourceResponse, ResourceListResponse } from '../interfaces/resource';
import { AppError } from '../middleware/error';

export class ResourceService {
  private resourceRepository: ResourceRepository;

  constructor() {
    this.resourceRepository = new ResourceRepository();
  }

  // 上传资源
  async createResource(resourceData: ResourceCreate, userId: number): Promise<ResourceResponse> {
    const resource = await this.resourceRepository.createResource(resourceData, userId);
    return this.mapResourceToResponse(resource);
  }

  // 获取资源详情
  async getResourceById(id: number): Promise<ResourceResponse> {
    const resource = await this.resourceRepository.findResourceById(id);
    if (!resource) {
      throw new AppError('Resource not found', 404);
    }
    return this.mapResourceToResponse(resource);
  }

  // 获取用户上传的资源列表
  async getUserResources(userId: number, page: number = 1, pageSize: number = 10): Promise<ResourceListResponse> {
    const { resources, total } = await this.resourceRepository.findResourcesByUserId(userId, page, pageSize);
    return {
      resources: resources.map(resource => this.mapResourceToResponse(resource)),
      total,
      page,
      pageSize,
    };
  }

  // 获取已审核通过的资源列表
  async getApprovedResources(page: number = 1, pageSize: number = 10): Promise<ResourceListResponse> {
    const { resources, total } = await this.resourceRepository.findApprovedResources(page, pageSize);
    return {
      resources: resources.map(resource => this.mapResourceToResponse(resource)),
      total,
      page,
      pageSize,
    };
  }

  // 获取待审核的资源列表
  async getPendingResources(page: number = 1, pageSize: number = 10): Promise<ResourceListResponse> {
    const { resources, total } = await this.resourceRepository.findPendingResources(page, pageSize);
    return {
      resources: resources.map(resource => this.mapResourceToResponse(resource)),
      total,
      page,
      pageSize,
    };
  }

  // 审核资源
  async reviewResource(id: number, status: 'approved' | 'rejected'): Promise<ResourceResponse> {
    const resource = await this.resourceRepository.findResourceById(id);
    if (!resource) {
      throw new AppError('Resource not found', 404);
    }

    if (resource.status !== 'pending') {
      throw new AppError('Resource already reviewed', 400);
    }

    const updatedResource = await this.resourceRepository.updateResource(id, { status });
    return this.mapResourceToResponse({ ...resource, ...updatedResource });
  }

  // 下载资源（增加下载次数）
  async downloadResource(id: number): Promise<ResourceResponse> {
    const resource = await this.resourceRepository.findResourceById(id);
    if (!resource) {
      throw new AppError('Resource not found', 404);
    }

    if (resource.status !== 'approved') {
      throw new AppError('Resource not approved', 400);
    }

    const updatedResource = await this.resourceRepository.incrementDownloadCount(id);
    return this.mapResourceToResponse({ ...resource, ...updatedResource });
  }

  // 辅助方法：将数据库资源对象映射为响应对象
  private mapResourceToResponse(resource: any): ResourceResponse {
    return {
      id: resource.id,
      title: resource.title,
      description: resource.description,
      type: resource.type,
      url: resource.url,
      status: resource.status,
      downloadCount: resource.downloadCount,
      userId: resource.userId,
      username: resource.user?.username || '',
      createdAt: resource.createdAt,
      updatedAt: resource.updatedAt,
    };
  }
}
