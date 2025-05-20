import axios, { AxiosResponse } from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
import { TBadgeListData, TBadgeListRawData, TDeleteBadge } from "../../classes/BadgeList";

export type TReturnBadgeListAPI = AxiosResponse<TBadgeListRawData[]>;

const _fetchBadgeList: TRequest<TReturnBadgeListAPI> = requestCreator<TReturnBadgeListAPI, unknown>(
  () => {
    return new Promise((resolve, reject) => {
      axios
        .get(`${process.env.NEXT_PUBLIC_API_URL}/badges`)
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          reject(err);
        });
    });
  },
);
const _updateBadgeList: TRequest<TReturnBadgeListAPI, TBadgeListData[]> = requestCreator<
  TReturnBadgeListAPI,
  TBadgeListData[]
>((options) => {
  return new Promise((resolve, reject) => {
    axios
      .post(`${process.env.NEXT_PUBLIC_API_URL}/badges`, {
        badges: options,
      })
      .then((data) => {
        resolve(data);
      })
      .catch((err) => {
        reject(err);
      });
  });
});

const _deleteBadgeList: TRequest<TReturnBadgeListAPI, TDeleteBadge> = requestCreator<
  TReturnBadgeListAPI,
  TDeleteBadge
>((id) => {
  return new Promise((resolve, reject) => {
    axios
      .delete(`${process.env.NEXT_PUBLIC_API_URL}/badges/${Number(id)}`)
      .then((data) => {
        resolve(data);
      })
      .catch((err) => {
        reject(err);
      });
  });
});

const fetchBadgeList = attachAbortController<TReturnBadgeListAPI>(_fetchBadgeList);

const updateBadgeList = attachAbortController<TReturnBadgeListAPI, TBadgeListData[]>(
  _updateBadgeList,
);

const deleteBadgeList = attachAbortController<TReturnBadgeListAPI, TDeleteBadge>(_deleteBadgeList);

const badgeListAPI = { fetchBadgeList, updateBadgeList, deleteBadgeList };

export default badgeListAPI;
