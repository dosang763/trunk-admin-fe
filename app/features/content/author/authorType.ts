interface RSData {
  webtoonAuthorId: number;
  rs: string;
  count: string;
}

interface DataStatistic {
  webtoonAuthorId: number;
  countComics: string;
  countEpisodes: string;
  views: string;
  purchases: string;
  revenueGT: string;
  revenueRT: string;
  authorGT: string;
  authorRT: string;
  countComicsGT: string;
  countComicsRT: string;
  mgTotal: null;
  mgCount: string;
  rsData: RSData[];
}

interface Social {
  id: number;
  userId: number;
  socialId: string;
  socialName: string;
  type: string;
  createdAt: string;
  updatedAt: string;
}

interface UserInfo {
  id: number;
  password: string;
  email: string;
  RTBalance: string;
  GTBalance: string;
  RTAvailable: string;
  GTAvailable: string;
  RTEarned: string;
  GTEarned: string;
  GTSpending: string;
  RTSpending: string;
  verifyStatus: string;
  totalEpisodesRead: number;
  totalReadTime: number;
  userBadgeId: number | null;
  verifiedAt: string;
  characterId: number;
  stamina: string;
  hp: string;
  episodePerCycle: number;
  refillAt: string;
  refillHpAt: string;
  registrationRewardCharecter: number;
  openRegistration: number;
  ipSignup: string;
  ipLastestLogin: string;
  lastestLogin: string;
  DAUTime: string;
  isNotEmailWhenRegisterSocial: boolean;
  method: string;
  syncStatus: string;
  publisherId: string;
  comment: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: null;
  social: Social;
}

interface PaymentStatus {
  completedAmount: number;
  hasDone: boolean;
  hasPending: boolean;
  webtoonAuthorId: number;
}

export interface AuthorInfo {
  id: number;
  name: string;
  address: string;
  memo: string;
  pendingGT: string;
  pendingRT: string;
  earningsGT: string;
  earningsRT: string;
  earnedGT: string;
  earnedRT: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  dataStatistic: DataStatistic;
  user: UserInfo;
  userId: number | null;
  paymentStatus: PaymentStatus;
}

export enum EWebtoonAuthorsEditLogsCategory {
  USER_ID = "user_id",
  ADDRESS = "address",
}

export interface AuthorEditLogs {
  id: number;
  category: EWebtoonAuthorsEditLogsCategory;
  webtoonAuthorsId: number;
  oldUserId?: number;
  newUserId?: number;
  oldAddress?: string;
  newAddress?: string;
  adminId: number;
  createdAt: string;
  oldUser?: UserInfo;
  newUser?: UserInfo;
  admin: {
    id: number;
    username: string;
    email: string;
  };
}

export interface AuthorRespones {
  page: number;
  size: number;
  totalPage: number;
  total: number;
  data: AuthorInfo[];
}

export type TAuthorResponse = {
  data: AuthorRespones;
};

export type AuthorInfoSelect = Omit<AuthorInfo, "dataStatistic" | "user" | "paymentStatus">;

export type TAuthorAllResponse = {
  data: AuthorInfoSelect[];
};

export type TAuthorEditLogsResponse = {
  data: AuthorEditLogs[];
};

export interface AuthorParams {
  page: number;
  take: number;
  paymentFormat?: string;
  fromTime?: string;
  toTime?: string;
  searchBy?: string;
  search?: string;
}

export interface AuthorRegistrationRequest {
  name: string;
  userId: number;
  address: string;
  memo: string;
}

export interface AuthorRegistrationResponse {
  status: number;
  data: boolean;
}

export interface AuthorNameCheckResponse {
  data: boolean;
}

export interface AuthorDetailResponse {
  data: AuthorInfo;
}

export interface AuthorUpdateRequest {
  id: number;
  name: string;
  userId: number;
  address: string;
  memo: string;
}
