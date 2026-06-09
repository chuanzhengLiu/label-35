import { ResourceRepository } from '../repositories/resource.repository';
import { ResourceCreate, ResourceResponse, ResourceListResponse } from '../interfaces/resource';
import { AppError } from '../middleware/error';
import { Prisma } from '@prisma/client';

type ResourceWithRelations = Prisma.ResourceGetPayload<{
  include: { user: true };
}>;

export class ResourceService {
  private resourceRepository: ResourceRepository;

  constructor() {
    this.resourceRepository = new ResourceRepository();
  }

  async createResource(resourceData: ResourceCreate, userId: number): Promise<ResourceResponse> {
    const resource = await this.resourceRepository.createResource(resourceData, userId);
    return this.mapResourceToResponse(resource as ResourceWithRelations);
  }

  async getResourceById(id: number): Promise<ResourceResponse> {
    const resource = await this.getResourceOrThrow(id);
    return this.mapResourceToResponse(resource);
  }

  async getUserResources(userId: number, page: number = 1, pageSize: number = 10): Promise<ResourceListResponse> {
    const { resources, total } = await this.resourceRepository.findResourcesByUserId(userId, page, pageSize);
    return {
      resources: resources.map(resource => this.mapResourceToResponse(resource as ResourceWithRelations)),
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
    const resource = await this.getResourceOrThrow(id);

    if (resource.status !== 'pending') {
      throw new AppError('Resource already reviewed', 400);
    }

    const updatedResource = await this.resourceRepository.updateResource(id, { status });
    return this.mapResourceToResponse({ ...resource, ...updatedResource } as ResourceWithRelations);
  }

  async downloadResource(id: number): Promise<ResourceResponse> {
    const resource = await this.getResourceOrThrow(id);

    if (resource.status !== 'approved') {
      throw new AppError('Resource not approved', 400);
    }

    const updatedResource = await this.resourceRepository.incrementDownloadCount(id);
    return this.mapResourceToResponse({ ...resource, ...updatedResource } as ResourceWithRelations);
  }

  private async getResourceOrThrow(id: number): Promise<ResourceWithRelations> {
    const resource = await this.resourceRepository.findResourceById(id);
    if (!resource) {
      throw new AppError('Resource not found', 404);
    }
    return resource;
  }

  private mapResourceToResponse(resource: ResourceWithRelations): ResourceResponse {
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
