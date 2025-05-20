import axios from "axios";
import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";

const _getUserMenu = requestCreator<{}, {}>(() => {
  return new Promise((resolve) => {
    resolve(axios.get(`${process.env.NEXT_PUBLIC_API_URL}/user-menu`));
  });
});

const _updateUsserMenu = requestCreator<{}, { listStatus: any }>((options) => {
  return new Promise((resolve) => {
    resolve(axios.put(`${process.env.NEXT_PUBLIC_API_URL}/user-menu`, options));
  });
});

const getUserMenu = attachAbortController<{}, {}>(_getUserMenu);
const updateUserMenu = attachAbortController<{}, { listStatus: any }>(_updateUsserMenu);

const userMenuAPI = {
  getUserMenu,
  updateUserMenu,
};

export default userMenuAPI;
