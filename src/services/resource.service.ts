import { ResourceRepository } from '../repositories/resource.repository';
import { ResourceCreate, ResourceUpdate, ResourceResponse, ResourceListResponse } from '../interfaces/resource';
import { AppError } from '../middleware/error';
import { assertFound } from '../utils/service';

export class ResourceService {
  private resourceRepository: ResourceRepository;

  constructor() {
    this.resourceRepository = new ResourceRepository();
  }

  async createResource(resourceData: ResourceCreate, userId: number): Promise<ResourceResponse> {
    const resource = await this.resourceRepository.createResource(resourceData, userId);
    return this.mapResourceToResponse(resource);
  }

  async getResourceById(id: number): Promise<ResourceResponse> {
    const resource = assertFound(await this.resourceRepository.findResourceById(id), 'Resource not found');
    return this.mapResourceToResponse(resource);
  }

  async getUserResources(userId: number, page: number = 1, pageSize: number = 10): Promise<ResourceListResponse> {
    const { resources, total } = await this.resourceRepository.findResourcesByUserId(userId, page, pageSize);
    return {
      resources: resources.map(resource => this.mapResourceToResponse(resource)),
      total,
      page,
      pageSize,
    };
  }

  async getApprovedResources(page: number = 1, pageSize: number = 10): Promise<ResourceListResponse> {
    const { resources, total } = await this.resourceRepository.findApprovedResources(page, pageSize);
    return {
      resources: resources.map(resource => this.mapResourceToResponse(resource)),
      total,
      page,
      pageSize,
    };
  }

  async getPendingResources(page: number = 1, pageSize: number = 10): Promise<ResourceListResponse> {
    const { resources, total } = await this.resourceRepository.findPendingResources(page, pageSize);
    return {
      resources: resources.map(resource => this.mapResourceToResponse(resource)),
      total,
      page,
      pageSize,
    };
  }

  async reviewResource(id: number, status: 'approved' | 'rejected'): Promise<ResourceResponse> {
    const resource = assertFound(await this.resourceRepository.findResourceById(id), 'Resource not found');

    if (resource.status !== 'pending') {
      throw new AppError('Resource already reviewed', 400);
    }

    const updatedResource = await this.resourceRepository.updateResource(id, { status });
    return this.mapResourceToResponse({ ...resource, ...updatedResource });
  }

  async downloadResource(id: number): Promise<ResourceResponse> {
    const resource = assertFound(await this.resourceRepository.findResourceById(id), 'Resource not found');

    if (resource.status !== 'approved') {
      throw new AppError('Resource not approved', 400);
    }

    const updatedResource = await this.resourceRepository.incrementDownloadCount(id);
    return this.mapResourceToResponse({ ...resource, ...updatedResource });
  }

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
