import { IResponseData } from "@/app/shared/types/type";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import axiosInstance from "./AxiosSetup";
import { TAdminSettingAccessPage, TAdminSettingGroup, TOtherStatRequest } from "./otherStatSlice";

export type TOtherStatReturn = IResponseData<TAdminSettingAccessPage>;

export type TUpdateOtherStatReturn = {
  status: number;
};

const _fetchOtherStat: TRequest<TOtherStatReturn> = requestCreator<TOtherStatReturn, unknown>(
  () => {
    return new Promise((resolve) => {
      resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/system-config/other-config`));
    });
  }
);

const _fetchSettingByGroup: TRequest<TOtherStatReturn, TAdminSettingGroup> = requestCreator<
  TOtherStatReturn,
  TAdminSettingGroup
>((params) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/admin/setting/group`, {
        params,
      })
    );
  });
});

const _updateOtherStat: TRequest<TUpdateOtherStatReturn, TOtherStatRequest> = requestCreator<
  TUpdateOtherStatReturn,
  TOtherStatRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/system-config/other-config`, options)
    );
  });
});

const fetchOtherStat = attachAbortController<TOtherStatReturn>(_fetchOtherStat);
const fetchSettingByGroup = attachAbortController<TOtherStatReturn, TAdminSettingGroup>(
  _fetchSettingByGroup
);
const updateOtherStat = attachAbortController<TUpdateOtherStatReturn, TOtherStatRequest>(
  _updateOtherStat
);

const otherStatAPI = { fetchOtherStat, fetchSettingByGroup, updateOtherStat };

export default otherStatAPI;
