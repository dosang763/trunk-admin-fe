import { SettingGroup, STATUS } from "@/app/utils/enum";

export type TAdminSetting = {
  createdAt: string;
  deletedAt: string | null;
  group: string;
  id: number;
  key: string;
  metadata: TMetaDataAdminSetting[];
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
export type TMetaDataAdminSetting = {
  createdAt: string;
  deletedAt: string | null;
  id: number;
  key: string;
  updatedAt: string;
  value: string;
};
export interface IUpdateAutoReplyParams {
  enabled: boolean;
  content: string;
  delay_minutes: number;
  admin_username: string;
  email_template: string;
  subject_prefix: string;
}
export interface IContentDate {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  key: string;
  value: string;
  group: SettingGroup;
  order: number;
  status: STATUS;
}
