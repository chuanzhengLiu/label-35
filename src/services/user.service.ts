import { UserRepository } from '../repositories/user.repository';
import { UserRegister, UserLogin, UserUpdate, UserProfile, AuthResponse } from '../interfaces/user';
import { hashPassword, verifyPassword } from '../utils/password';
import { generateToken } from '../utils/jwt';
import { AppError } from '../middleware/error';
import { Prisma } from '@prisma/client';

type UserWithIncludes = Prisma.UserGetPayload<{}>;

export class UserService {
  private userRepository: UserRepository;

  constructor() {
    this.userRepository = new UserRepository();
  }

  async register(userData: UserRegister): Promise<AuthResponse> {
    const existingUserByEmail = await this.userRepository.findUserByEmail(userData.email);
    if (existingUserByEmail) {
      throw new AppError('Email already exists', 400);
    }

    const existingUserByUsername = await this.userRepository.findUserByUsername(userData.username);
    if (existingUserByUsername) {
      throw new AppError('Username already exists', 400);
    }

    const hashedPassword = await hashPassword(userData.password);

    const user = await this.userRepository.createUser({
      ...userData,
      password: hashedPassword,
    });

    const token = generateToken(user.id);

    return {
      token,
      user: this.mapUserToProfile(user),
    };
  }

  async login(loginData: UserLogin): Promise<AuthResponse> {
    const user = await this.userRepository.findUserByEmail(loginData.email);
    if (!user) {
      throw new AppError('Invalid email or password', 401);
    }

    const isValidPassword = await verifyPassword(loginData.password, user.password);
    if (!isValidPassword) {
      throw new AppError('Invalid email or password', 401);
    }

    const token = generateToken(user.id);

    return {
      token,
      user: this.mapUserToProfile(user),
    };
  }

  async getUserProfile(userId: number): Promise<UserProfile> {
    const user = await this.userRepository.findUserById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return this.mapUserToProfile(user);
  }

  async updateUserProfile(userId: number, userData: UserUpdate): Promise<UserProfile> {
    const existingUser = await this.userRepository.findUserById(userId);
    if (!existingUser) {
      throw new AppError('User not found', 404);
    }

    if (userData.password) {
      userData.password = await hashPassword(userData.password);
    }

    const updatedUser = await this.userRepository.updateUser(userId, userData);
    return this.mapUserToProfile(updatedUser);
  }

  private mapUserToProfile(user: UserWithIncludes): UserProfile {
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
