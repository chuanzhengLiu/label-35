import { Router, Request, Response } from 'express';
import { UserService } from '../services/user.service';
import { UserRegister, UserLogin, UserUpdate } from '../interfaces/user';
import { authenticateToken } from '../middleware/auth';
import { asyncHandler, success, created, requireUserId } from '../utils/handler';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  async register(req: Request, res: Response) {
    const userData: UserRegister = req.body;
    const result = await this.userService.register(userData);
    created(res, result, 'User registered successfully');
  }

  async login(req: Request, res: Response) {
    const loginData: UserLogin = req.body;
    const result = await this.userService.login(loginData);
    success(res, result, 'Login successful');
  }

  async getProfile(req: Request, res: Response) {
    const userId = requireUserId(req);
    const result = await this.userService.getUserProfile(userId);
    success(res, result, 'Profile retrieved successfully');
  }

  async updateProfile(req: Request, res: Response) {
    const userId = requireUserId(req);
    const userData: UserUpdate = req.body;
    const result = await this.userService.updateUserProfile(userId, userData);
    success(res, result, 'Profile updated successfully');
  }

  registerRoutes(router: Router) {
    router.post('/auth/register', asyncHandler(this.register.bind(this)));
    router.post('/auth/login', asyncHandler(this.login.bind(this)));
    router.get('/user/profile', authenticateToken, asyncHandler(this.getProfile.bind(this)));
    router.put('/user/profile', authenticateToken, asyncHandler(this.updateProfile.bind(this)));
  }
}
