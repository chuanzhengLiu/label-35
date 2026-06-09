import { UserRepository } from '../repositories/user.repository';
import { UserRegister, UserLogin, UserUpdate, UserProfile, AuthResponse } from '../interfaces/user';
import { hashPassword, verifyPassword } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { AppError } from '../middleware/error';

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

    // 生成 JWT 令牌
    const token = generateToken(user.id);

    // 构建用户资料响应
    const userProfile: UserProfile = {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
      avatar: user.avatar || undefined,
      createdAt: user.createdAt,
    };

    return {
      token,
      user: userProfile,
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

    // 生成 JWT 令牌
    const token = generateToken(user.id);

    // 构建用户资料响应
    const userProfile: UserProfile = {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
      avatar: user.avatar || undefined,
      createdAt: user.createdAt,
    };

    return {
      token,
      user: userProfile,
    };
  }

  // 获取用户资料
  async getUserProfile(userId: number): Promise<UserProfile> {
    const user = await this.userRepository.findUserById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      name: user.name,
      avatar: user.avatar || undefined,
      createdAt: user.createdAt,
    };
  }

  // 更新用户资料
  async updateUserProfile(userId: number, userData: UserUpdate): Promise<UserProfile> {
    // 检查用户是否存在
    const existingUser = await this.userRepository.findUserById(userId);
    if (!existingUser) {
      throw new AppError('User not found', 404);
    }

    // 如果更新密码，需要加密
    if (userData.password) {
      userData.password = await hashPassword(userData.password);
    }

    // 更新用户资料
    const updatedUser = await this.userRepository.updateUser(userId, userData);

    return {
      id: updatedUser.id,
      username: updatedUser.username,
      email: updatedUser.email,
      name: updatedUser.name,
      avatar: updatedUser.avatar || undefined,
      createdAt: updatedUser.createdAt,
    };
  }
}
