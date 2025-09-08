import { IPagination } from "@/app/shared/types/type";

export interface ICategoriesData {
  data: ICategories[];
  pagination: IPagination;
}

export interface ICategories {
  id: number;
  name: string;
  title: string;
  description: string;
  status: string;
  order: number;
  expectedResponseTime: number;
  expectedResolutionTime: number;
  createdAt: Date;
  updatedAt: Date;
  totalTickets: number;
  activeTickets: number;
}
