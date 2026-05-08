import { CardType, PaymentMethod, PayMethod, STATUS } from "@/app/utils/enum";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import axiosInstance from "../configuration/AxiosSetup";
import { IActiveSanction } from "../user/userAPI";

export interface IRecentPayment {
  method: PaymentMethod;
  payMethod: PayMethod;
  subscription?: ISubscription;
}
export interface IResponseQA {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string;
  email: string;
  status: string;
  signUpIp: string;
  verificationIp: string;
  totalPurchases: number;
  totalPaymentPurchase: number;
  platform: string;
  ref: string;
  gender: string;
  agreeUseInfomation: boolean;
  agreeUseInfomationAt: null;
  isMatureContent: boolean;
  isAdultVerified: boolean;
  sanctions: [];
  userContents: UserContent[];
  sessions: Session[];
  subscriptions: Subscription[];
  payments: Payment[];
  supportTickets: SupportTicket[];
  language: string;
  loginWithSocial: string;
  isNotEmailWhenRegisterSocial: boolean;
  userSocialId: number;
  userType: string;
  latestSession: LatestSession;
  activeSanction: IActiveSanction | null;
  isCurrentlyRestricted: boolean;
  lastActiveTime: string;
  sessionCount: number;
  recentPaymentMethod: string | null;
  admin?: { username: string };
  responseCompletedTime?: string;
  safeModeAvailable?: boolean;
  recentPayment: IRecentPayment | null;
  totalAmountKrwPurchase: number;
  signUpMethod: string;
  activeVip: IActiveVip;
  loginMethods: string[] | null;
  isWhitelistedForTestingPlans: boolean;
}

export interface IActiveVip {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string;
  adminNote: string;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface LatestSession {
  id: number;
  ipAddress: string;
  platform: string;
  lastUpdateTimestamp: string;
  createdAt: string;
}
export interface ISubscription {
  id: number;
  status: STATUS;
  // Extended fields for admin actions and reasons
  cancellationAdmin?: { username: string } | null;
  cancellationReason?: string | null;
  cardType?: CardType | null;
}

export interface Payment {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string;
  amount: string;
  amountKrw: string;
  currency: string;
  language: string;
  status: string;
  method: string;
  idempotencyKey: string;
  providerCaptureId: string;
  providerPaymentId: string;
  providerOrderStatus: string;
  ip: string;
  platform: string;
  isFirstPurchase: boolean;
  subscription: ISubscription;
  refundReason?: string | null;
  refundByAdmin?: { username: string } | null;
}

export interface Session {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string;
  uuid: string;
  ipAddress: string;
  userAgent: string;
  platform: string;
  browser: string;
  status: string;
  lastUpdateTimestamp: string;
  os: string;
}

export interface Subscription {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string;
  currency: string;
  status: string;
  startedAt: string;
  expiresAt: string;
  autoRenew: boolean;
  isTrial: boolean;
  trialDays: number;
  subscriptionPlan: SubscriptionPlan;
}

export interface SubscriptionPlan {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string;
  name: string;
  description?: string;
  price: string;
  discountPrice: string;
  isPopular: boolean;
  duration: number;
  currency: string;
  status: string;
}

export interface SupportTicket {
  id: number;
  userId: number;
  categoryId: number;
  ticketNumber: string;
  subject: string;
  description: string;
  attachments: string[];
  priority: string;
  status: string;
  assignedAdminId: number | null;
  isRead: boolean;
  responseCheckTime: Date;
  closedAt: null;
  contextData: null;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  category: Category;
  assignedAdmin: AssignedAdmin | null;
  AdminResponseTime: string;
  responseTimeUserRead: string;
}

export interface AssignedAdmin {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  email: string;
  username: string;
  role: string;
  status: string;
  forgotPasswordToken: string;
  forgotPasswordTokenExpiresAt: Date;
}

export interface Category {
  id: number;
  name: string;
  title: string;
  description: string;
  status: string;
  order: number;
  expectedResponseTime: number;
  expectedResolutionTime: number;
  defaultAssigneeId: null;
  autoAssign: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
}

export interface UserContent {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  type: string;
  status: string;
  ipAddress: string;
  userAgent: string;
  platform: string;
  browser: string;
  os: string;
  lastUpdateTime: string;
  episode: Episode;
  content: Content;
  language: string;
  user?: {
    language: string;
  };
}

export interface Content {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  title: string;
  description: string;
  imagePc: string;
  imageMobile: string;
  expectedReleaseDate: string;
  isAdult: boolean;
  status: string;
  viewCount: number;
  author?: {
    id: number;
    createdAt: string;
    updatedAt: string;
    deletedAt: any;
    name: string;
    email: string;
    bankNumber: string;
    memo: string;
  };
}

export interface Episode {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt: null;
  episodeNumber: number;
  status: string;
  episodeString: null | string;
  title: string;
  expectedReleaseDate: Date;
  thumbnail: string;
  noneUserViewing: boolean;
  viewCount: number;
  paymentType: string;
  paymentUnit: string;
  paymentAmount: null;
  bgColor: string;
  res?: IResponseQA[];
}

export type TQaByUserIdReturn = {
  data: {
    totalRow: number;
    totalPage: number;
    page: number;
    size: number;
    data: IResponseQA[];
  };
};

export type TQaByUserIdRequest = {
  id: number;
  page: number;
  limit: number;
};

export type TSupportTicketsByUserIdReturn = {
  data: {
    totalRow: number;
    totalPage: number;
    page: number;
    size: number;
    data: SupportTicket[];
  };
};

export type TSupportTicketsByUserIdRequest = {
  userId: number;
  page: number;
  limit: number;
};

const _getQAByUserId: TRequest<TQaByUserIdReturn, TQaByUserIdRequest> = requestCreator<
  TQaByUserIdReturn,
  TQaByUserIdRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(
        `${process.env.NEXT_PUBLIC_API_URL}/user-management/user-by-id/${options.id}`,
        {
          params: { ...options },
        }
      )
    );
  });
});

const _getSupportTicketsByUserId: TRequest<
  TSupportTicketsByUserIdReturn,
  TSupportTicketsByUserIdRequest
> = requestCreator<TSupportTicketsByUserIdReturn, TSupportTicketsByUserIdRequest>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/support/tickets/by-user/${options.userId}`,
        {
          params: { page: options.page, limit: options.limit },
        }
      )
    );
  });
});

const getQAByUserId = attachAbortController<TQaByUserIdReturn, TQaByUserIdRequest>(_getQAByUserId);
const getSupportTicketsByUserId = attachAbortController<
  TSupportTicketsByUserIdReturn,
  TSupportTicketsByUserIdRequest
>(_getSupportTicketsByUserId);

const qaCustomerServiceAPI = { getQAByUserId, getSupportTicketsByUserId };

export default qaCustomerServiceAPI;
