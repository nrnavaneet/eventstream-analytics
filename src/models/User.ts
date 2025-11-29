export interface User {
  id: string;
  email: string;
  username: string;
  passwordHash: string;
  tenantId: string;
  role: 'admin' | 'user' | 'viewer';
  isActive: boolean;
  apiKey?: string;
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;
}

export interface CreateUserDto {
  email: string;
  username: string;
  password: string;
  tenantId: string;
  role?: 'admin' | 'user' | 'viewer';
}

export interface UpdateUserDto {
  email?: string;
  username?: string;
  role?: 'admin' | 'user' | 'viewer';
  isActive?: boolean;
}

export interface UserWithTenant extends User {
  tenant?: {
    id: string;
    name: string;
  };
}



