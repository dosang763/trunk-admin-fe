export interface ICategoriesData {
  data: ICategories[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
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
export type CategoryCreateRequest = {
  title: string;
};

export type CategoryDeleteRequest = {
  id: number;
};
