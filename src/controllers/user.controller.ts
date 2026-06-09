import { Request, Response, Router } from 'express';
import { UserService } from '../services/user.service';
import { UserRegister, UserLogin, UserUpdate } from '../interfaces/user';
import { asyncHandler, sendSuccess, sendCreated } from '../utils/response';
import { authenticateToken } from '../middleware/auth';
import { AuthenticatedRequest } from '../types/express';

export class UserController {
  private userService: UserService;

  constructor() {
    this.userService = new UserService();
  }

  register = asyncHandler(async (req: Request, res: Response) => {
    const userData: UserRegister = req.body;
    const result = await this.userService.register(userData);
    sendCreated(res, result, 'User registered successfully');
  });

  login = asyncHandler(async (req: Request, res: Response) => {
    const loginData: UserLogin = req.body;
    const result = await this.userService.login(loginData);
    sendSuccess(res, result, 'Login successful');
  });

  getProfile = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as AuthenticatedRequest).userId;
    const result = await this.userService.getUserProfile(userId);
    sendSuccess(res, result, 'Profile retrieved successfully');
  });

  updateProfile = asyncHandler(async (req: Request, res: Response) => {
    const userId = (req as AuthenticatedRequest).userId;
    const userData: UserUpdate = req.body;
    const result = await this.userService.updateUserProfile(userId, userData);
    sendSuccess(res, result, 'Profile updated successfully');
  });

  registerRoutes(router: Router) {
    router.post('/auth/register', this.register);
    router.post('/auth/login', this.login);
    router.get('/user/profile', authenticateToken, this.getProfile);
    router.put('/user/profile', authenticateToken, this.updateProfile);
  }
}
