export interface IMeta {
  duration: string;
  message: string;
  statusCode: number;
  timestamp: string;
}

export interface IPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface IData<Data> extends IMeta {
  data: Data;
  allUsersEmailId?: Array<{
    id: number;
    email: string;
  }>;
  currentPage?: number;
}

export type IResponseData<Data> = {
  data: IData<Data>;
};

export type IDataWithPage<Data> = {
  data: Data;
  total: number;
  totalPages: number;
  currentPage: number;
  limit: number;
  deletedCount: number;
  restrictedCount: number;
  generalCount: number;
};

export type IResponsePage = {
  total: number;
  totalPages: number;
  currentPage: number;
  limit: number;
};

export type IErrorResponse = {
  error: string;
  message: string;
  statusCode: number;
};

export type TRequestPage = {
  page: number;
  limit: number;
};
export type TErrorResponse = {
  key: string;
  message: string;
};
