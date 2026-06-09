import { prisma } from '../utils/database';
import { ResourceCreate, ResourceUpdate } from '../interfaces/resource';

export class ResourceRepository {
  // 创建新资源
  async createResource(resourceData: ResourceCreate, userId: number) {
    return prisma.resource.create({
      data: {
        ...resourceData,
        userId,
        status: 'pending',
        downloadCount: 0,
      },
    });
  }

  // 根据 ID 查找资源
  async findResourceById(id: number) {
    return prisma.resource.findUnique({
      where: { id },
      include: {
        user: true,
      },
    });
  }

  // 根据用户 ID 查找资源列表
  async findResourcesByUserId(userId: number, page: number = 1, pageSize: number = 10) {
    const skip = (page - 1) * pageSize;
    return {
      resources: await prisma.resource.findMany({
        where: { userId },
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      total: await prisma.resource.count({ where: { userId } }),
    };
  }

  // 查找所有已审核通过的资源
  async findApprovedResources(page: number = 1, pageSize: number = 10) {
    const skip = (page - 1) * pageSize;
    return {
      resources: await prisma.resource.findMany({
        where: { status: 'approved' },
        include: {
          user: true,
        },
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      total: await prisma.resource.count({ where: { status: 'approved' } }),
    };
  }

  // 查找待审核的资源
  async findPendingResources(page: number = 1, pageSize: number = 10) {
    const skip = (page - 1) * pageSize;
    return {
      resources: await prisma.resource.findMany({
        where: { status: 'pending' },
        include: {
          user: true,
        },
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
      total: await prisma.resource.count({ where: { status: 'pending' } }),
    };
  }

  // 更新资源
  async updateResource(id: number, resourceData: ResourceUpdate) {
    return prisma.resource.update({
      where: { id },
      data: resourceData,
    });
  }

  // 增加下载次数
  async incrementDownloadCount(id: number) {
    return prisma.resource.update({
      where: { id },
      data: {
        downloadCount: {
          increment: 1,
        },
      },
    });
  }
}
