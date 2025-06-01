import { STATUS } from "@/app/utils/enum";

export type ILanguageAdmin = {
  langId: number;
  lang: string;
  currency: string;
  subscription: string;
  coins: string;
  date: string;
  status: STATUS;
};

export type ILanguageAdminForm = ILanguageAdmin & {
  isEditing?: boolean;
};
