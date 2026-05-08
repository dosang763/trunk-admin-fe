import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator } from "../../classes/API";
import axiosInstance from "../configuration/AxiosSetup";

const _getUserMenu = requestCreator<{}, {}>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/user-menu`));
  });
});

const _updateUsserMenu = requestCreator<{}, { listStatus: any }>((options) => {
  return new Promise((resolve) => {
    resolve(axiosInstance.put(`${process.env.NEXT_PUBLIC_API_URL}/user-menu`, options));
  });
});

const getUserMenu = attachAbortController<{}, {}>(_getUserMenu);
const updateUserMenu = attachAbortController<{}, { listStatus: any }>(_updateUsserMenu);

const userMenuAPI = {
  getUserMenu,
  updateUserMenu,
};

export default userMenuAPI;
