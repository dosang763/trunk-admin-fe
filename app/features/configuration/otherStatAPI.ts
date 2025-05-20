import axios from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import { TOtherStatConfiguration, TOtherStatRequest } from "./otherStatSlice";

export type TOtherStatReturn = {
  data: TOtherStatConfiguration;
};

export type TUpdateOtherStatReturn = {
  status: number;
};

const _fetchOtherStat: TRequest<TOtherStatReturn> = requestCreator<TOtherStatReturn, unknown>(
  () => {
    return new Promise((resolve) => {
      resolve(axios.get(`${process.env.NEXT_PUBLIC_API_URL}/system-config/other-config`));
    });
  },
);

const _updateOtherStat: TRequest<TUpdateOtherStatReturn, TOtherStatRequest> = requestCreator<
  TUpdateOtherStatReturn,
  TOtherStatRequest
>((options) => {
  return new Promise((resolve) => {
    resolve(axios.put(`${process.env.NEXT_PUBLIC_API_URL}/system-config/other-config`, options));
  });
});

const fetchOtherStat = attachAbortController<TOtherStatReturn>(_fetchOtherStat);
const updateOtherStat = attachAbortController<TUpdateOtherStatReturn, TOtherStatRequest>(
  _updateOtherStat,
);

const otherStatAPI = { fetchOtherStat, updateOtherStat };

export default otherStatAPI;
