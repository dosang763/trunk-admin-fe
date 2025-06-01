import { STATUS } from "@/app/utils/enum";

export type TAdminSetting = {
  createdAt: string;
  deletedAt: string | null;
  group: string;
  id: number | null;
  key: string;
  metadata: [];
  order: number;
  status: STATUS;
  updatedAt: string;
  value: string;
};

export type TSettingUpdate = {
  key: string;
  status: STATUS;
};

export type TAdminSettingRequest = {
  settings: TSettingUpdate[];
};
