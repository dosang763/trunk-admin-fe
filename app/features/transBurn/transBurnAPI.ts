import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import { ACTIVITY_SUBTYPE } from "../activityTracking/userTrackingSlice";
import axiosInstance from "../configuration/AxiosSetup";
import { ISocial } from "../user/userSlice";

interface IUserActivityTransBurn {
  id: number;
  email: string;
  social: ISocial;
}

interface IActivityTransBurn {
  id: number;
  userId: number;
  subType: ACTIVITY_SUBTYPE;
  asset: number | string;
  user: IUserActivityTransBurn;
  note: string;
}

export type TTransBurnData = {
  id: number;
  burn_SGT: number | string;
  burn_SRT: number | string;
  createdAt: string;
  activity: IActivityTransBurn;
};

export type TTotalBurning = {
  totalBurnSGT: string;
  totalBurnSRT: string;
};

export type TTransBurnReturn = {
  data: {
    page: number;
    size: number;
    total: number;
    totalPage: number;
    data: TTransBurnData[];
    totalBurning?: TTotalBurning;
  };
};

export type TTransBurnRequest = {
  page: number;
  limit: number;
  fromTime?: string;
  toTime?: string;
};

const _getTransBurn: TRequest<TTransBurnReturn, TTransBurnRequest> = requestCreator<
  TTransBurnReturn,
  TTransBurnRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/burning-histories`, {
        params: { ...options },
      })
    );
  });
});

const getTransBurn = attachAbortController<TTransBurnReturn, TTransBurnRequest>(_getTransBurn);

const transBurnAPI = { getTransBurn };

export default transBurnAPI;
