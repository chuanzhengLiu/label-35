import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';
import { UserRegister, UserLogin, UserUpdate } from '../interfaces/user';
import { authenticateToken } from '../middleware/auth';
import { asyncHandler, successResponse } from '../utils/controller';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  // 注册接口
  register = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userData: UserRegister = req.body;
    const result = await this.userService.register(userData);
    successResponse(res, result, 'User registered successfully', 201);
  });

  // 登录接口
  login = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const loginData: UserLogin = req.body;
    const result = await this.userService.login(loginData);
    successResponse(res, result, 'Login successful');
  });

  // 获取个人资料接口
  getProfile = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.userId!;
    const result = await this.userService.getUserProfile(userId);
    successResponse(res, result, 'Profile retrieved successfully');
  });

  // 更新个人资料接口
  updateProfile = asyncHandler(async (req: Request, res: Response, next: NextFunction) => {
    const userId = req.userId!;
    const userData: UserUpdate = req.body;
    const result = await this.userService.updateUserProfile(userId, userData);
    successResponse(res, result, 'Profile updated successfully');
  });

  // 注册路由
  registerRoutes(router: any) {
    router.post('/auth/register', this.register.bind(this));
    router.post('/auth/login', this.login.bind(this));
    router.get('/user/profile', authenticateToken, this.getProfile.bind(this));
    router.put('/user/profile', authenticateToken, this.updateProfile.bind(this));
  }
}
