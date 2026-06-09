import { Request, Response, Router } from 'express';
import { UserService } from '../services/user.service';
import { UserRegister, UserLogin, UserUpdate } from '../interfaces/user';
import { authenticateToken } from '../middleware/auth';
import { asyncHandler, success } from '../utils/response';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  // 注册接口
  register = async (req: Request, res: Response) => {
    const userData: UserRegister = req.body;
    const result = await this.userService.register(userData);
    success(res, result, 'User registered successfully', 201);
  };

  // 登录接口
  login = async (req: Request, res: Response) => {
    const loginData: UserLogin = req.body;
    const result = await this.userService.login(loginData);
    success(res, result, 'Login successful');
  };

  // 获取个人资料接口
  getProfile = async (req: Request, res: Response) => {
    const result = await this.userService.getUserProfile(req.userId);
    success(res, result, 'Profile retrieved successfully');
  };

  // 更新个人资料接口
  updateProfile = async (req: Request, res: Response) => {
    const userData: UserUpdate = req.body;
    const result = await this.userService.updateUserProfile(req.userId, userData);
    success(res, result, 'Profile updated successfully');
  };

  // 注册路由
  registerRoutes(router: Router) {
    router.post('/auth/register', asyncHandler(this.register));
    router.post('/auth/login', asyncHandler(this.login));
    router.get('/user/profile', authenticateToken, asyncHandler(this.getProfile));
    router.put('/user/profile', authenticateToken, asyncHandler(this.updateProfile));
  }
}
