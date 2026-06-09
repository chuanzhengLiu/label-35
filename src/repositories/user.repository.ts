import { prisma } from '../utils/database';
import { UserRegister, UserUpdate } from '../interfaces/user';

export class UserRepository {
  // 创建新用户
  async createUser(userData: UserRegister) {
    return prisma.user.create({
      data: {
        username: userData.username,
        email: userData.email,
        password: userData.password,
        name: userData.name,
      },
    });
  }

  // 根据邮箱查找用户
  async findUserByEmail(email: string) {
    return prisma.user.findUnique({
      where: { email },
    });
  }

  // 根据用户名查找用户
  async findUserByUsername(username: string) {
    return prisma.user.findUnique({
      where: { username },
    });
  }

  // 根据 ID 查找用户
  async findUserById(id: number) {
    return prisma.user.findUnique({
      where: { id },
    });
  }

  // 更新用户资料
  async updateUser(id: number, userData: UserUpdate) {
    return prisma.user.update({
      where: { id },
      data: userData,
    });
  }
}
