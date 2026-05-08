export interface ICategoryData {
  data: ICategory[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ICategory {
  id: number;
  createdAt: Date;
  updatedAt: Date;
  name: string;
  title: string;
  description: null | string;
  status: string;
  order: number;
  expectedResponseTime: number;
  expectedResolutionTime: number;
  totalTickets: number;
  activeTickets: number;
}
export type CategoryOrderRequest = {
  title: string;
  order: number;
};
