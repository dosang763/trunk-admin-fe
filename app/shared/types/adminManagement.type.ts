import { ROLE_ADMIN, STATUS } from "@/app/utils/enum";
import { IDataWithPage, IResponseData } from "./type";

export type TAdmin = {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  email: string;
  username: string;
  role: ROLE_ADMIN;
  status: STATUS;
};

export type TAdminListReturn = IResponseData<IDataWithPage<TAdmin[]>>;
