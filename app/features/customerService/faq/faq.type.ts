import { IPagination } from "@/app/shared/types/type";

export interface IFaqData {
  data: IFaq[];
  pagination: IPagination;
}

export interface IFaq {
  id: number;
  title: string;
  category: ICategory;
  status: string;
  viewCount: number;
  order: number;
  admin: IAdmin;
  createdAt: Date;
  updatedAt: Date;
}

export interface IAdmin {
  id: number;
  username: string;
}

export interface ICategory {
  id: number;
  name: string;
  title: string;
}

export type IFaqDetail = IFaq & {
  content: string;
};
