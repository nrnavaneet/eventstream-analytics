export interface Tenant {
  id: string;
  name: string;
  domain?: string;
  apiKey: string;
  isActive: boolean;
  plan: 'free' | 'basic' | 'pro' | 'enterprise';
  rateLimit: number;
  retentionDays: number;
  createdAt: Date;
  updatedAt: Date;
  settings?: TenantSettings;
}

export interface TenantSettings {
  webhooksEnabled: boolean;
  realTimeProcessing: boolean;
  customEventTypes: string[];
  allowedSources: string[];
  dataRetention: {
    rawEvents: number; // days
    aggregatedData: number; // days
  };
}

export interface CreateTenantDto {
  name: string;
  domain?: string;
  plan?: 'free' | 'basic' | 'pro' | 'enterprise';
  settings?: Partial<TenantSettings>;
}

export interface UpdateTenantDto {
  name?: string;
  domain?: string;
  isActive?: boolean;
  plan?: 'free' | 'basic' | 'pro' | 'enterprise';
  rateLimit?: number;
  retentionDays?: number;
  settings?: Partial<TenantSettings>;
}



