import { UserRepository } from '../repositories/user.repository';
import { UserRegister, UserLogin, UserUpdate, UserProfile, AuthResponse } from '../interfaces/user';
import { hashPassword, verifyPassword } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { AppError, assertFound } from '../middleware/error';

export class UserService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  // 用户注册
  async register(userData: UserRegister): Promise<AuthResponse> {
    // 检查邮箱是否已存在
    const existingUserByEmail = await this.userRepository.findUserByEmail(userData.email);
    if (existingUserByEmail) {
      throw new AppError('Email already exists', 400);
    }

    // 检查用户名是否已存在
    const existingUserByUsername = await this.userRepository.findUserByUsername(userData.username);
    if (existingUserByUsername) {
      throw new AppError('Username already exists', 400);
    }

    // 密码加密
    const hashedPassword = await hashPassword(userData.password);

    // 创建用户
    const user = await this.userRepository.createUser({
      ...userData,
      password: hashedPassword,
    });

    return {
      token: generateToken(user.id),
      user: this.mapUserToProfile(user),
    };
  }

  // 用户登录
  async login(loginData: UserLogin): Promise<AuthResponse> {
    // 查找用户
    const user = await this.userRepository.findUserByEmail(loginData.email);
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    // 验证密码
    const isValidPassword = await verifyPassword(loginData.password, user.password);
    if (!isValidPassword) {
      throw new AppError('Invalid email or password', 401);
    }

    return {
      token: generateToken(user.id),
      user: this.mapUserToProfile(user),
    };
  }

  // 获取用户资料
  async getUserProfile(userId: number): Promise<UserProfile> {
    const user = await this.userRepository.findUserById(userId);
    assertFound(user, 'User not found');
    return this.mapUserToProfile(user);
  }

  // 更新用户资料
  async updateUserProfile(userId: number, userData: UserUpdate): Promise<UserProfile> {
    // 检查用户是否存在
    const existingUser = await this.userRepository.findUserById(userId);
    assertFound(existingUser, 'User not found');

    // 如果更新密码，需要加密
    if (userData.password) {
      userData.password = await hashPassword(userData.password);
    }

    // 更新用户资料
    const updatedUser = await this.userRepository.updateUser(userId, userData);
    return this.mapUserToProfile(updatedUser);
  }

  // 辅助方法：将数据库用户对象映射为对外资料对象
  private mapUserToProfile(user: {
    id: number;
    username: string;
    email: string;
    name: string;
    avatar: string | null;
    createdAt: Date;
  }): UserProfile {
    return {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
      avatar: user.avatar || undefined,
      createdAt: user.createdAt,
    };
  }
}
