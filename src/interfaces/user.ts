export interface UserRegister {
  username: string;
  email: string;
  password: string;
  name: string;
}

export interface UserLogin {
  email: string;
  password: string;
}

export interface UserUpdate {
  name?: string;
  avatar?: string;
  password?: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt: Date;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}
