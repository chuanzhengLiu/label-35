import { Request, Response } from 'express';
import { UserService } from '../services/user.service';
import { UserRegister, UserLogin, UserUpdate } from '../interfaces/user';
import { StandardResponse } from '../interfaces/response';
import { authenticateToken } from '../middleware/auth';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  // 注册接口
  async register(req: Request, res: Response) {
    try {
      const userData: UserRegister = req.body;
      const result = await this.userService.register(userData);

      const response: StandardResponse<typeof result> = {
        code: 201,
        message: 'User registered successfully',
        data: result,
      };

      res.status(201).json(response);
    } catch (error: any) {
      const response: StandardResponse<null> = {
        code: error.statusCode || 500,
        message: error.message || 'Internal Server Error',
        data: null,
      };

      res.status(error.statusCode || 500).json(response);
    }
  }

  // 登录接口
  async login(req: Request, res: Response) {
    try {
      const loginData: UserLogin = req.body;
      const result = await this.userService.login(loginData);

      const response: StandardResponse<typeof result> = {
        code: 200,
        message: 'Login successful',
        data: result,
      };

      res.status(200).json(response);
    } catch (error: any) {
      const response: StandardResponse<null> = {
        code: error.statusCode || 500,
        message: error.message || 'Internal Server Error',
        data: null,
      };

      res.status(error.statusCode || 500).json(response);
    }
  }

  // 获取个人资料接口
  async getProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const result = await this.userService.getUserProfile(userId);

      const response: StandardResponse<typeof result> = {
        code: 200,
        message: 'Profile retrieved successfully',
        data: result,
      };

      res.status(200).json(response);
    } catch (error: any) {
      const response: StandardResponse<null> = {
        code: error.statusCode || 500,
        message: error.message || 'Internal Server Error',
        data: null,
      };

      res.status(error.statusCode || 500).json(response);
    }
  }

  // 更新个人资料接口
  async updateProfile(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;
      const userData: UserUpdate = req.body;
      const result = await this.userService.updateUserProfile(userId, userData);

      const response: StandardResponse<typeof result> = {
        code: 200,
        message: 'Profile updated successfully',
        data: result,
      };

      res.status(200).json(response);
    } catch (error: any) {
      const response: StandardResponse<null> = {
        code: error.statusCode || 500,
        message: error.message || 'Internal Server Error',
        data: null,
      };

      res.status(error.statusCode || 500).json(response);
    }
  }

  // 注册路由
  registerRoutes(router: any) {
    router.post('/auth/register', this.register.bind(this));
    router.post('/auth/login', this.login.bind(this));
    router.get('/user/profile', authenticateToken, this.getProfile.bind(this));
    router.put('/user/profile', authenticateToken, this.updateProfile.bind(this));
  }
}
