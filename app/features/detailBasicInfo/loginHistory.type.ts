export interface ILoginHistoryData {
  data: ILoginHistory[];
  total: number;
  totalPages: number;
  currentPage: number;
  limit: number;
}

export interface ILoginHistory {
  id: number;
  uuid: string;
  ipAddress: string;
  userAgent: string;
  platform: string;
  browser: string;
  os: string;
  status: string;
  lastUpdateTimestamp: string;
  createdAt: string;
  updatedAt: string;
  user: User;
  isActive: boolean;
  loginDuration: number;
  lastActiveTime: string | null;
  loginMethod: string;
}

export interface User {
  id: number;
  email: string;
}
