import { attachAbortController } from "../../classes/AbortSignal";
import { requestCreator, TRequest } from "../../classes/API";
// import { useAppDispatch } from "../../hooks/common";
// import { toastMessageActions } from "../toastMessage/toastMessageSlice";
import axiosInstance from "../configuration/AxiosSetup";
import { TUser } from "./authSlice";

export type TLoginReturn = {
  data: {
    data: {
      access_token?: string;
      refresh_token?: string;
      type: string;
      message: string[];
    };
  };
};
export type TLoginOption = { username: string; password: string; delay?: number };

export type TProfileReturn = {
  data: TUser;
};

export type TForgotPasswordReturn = {
  data: {
    email?: string;
    message?: string;
  };
};

export type TResetPasswordOption = {
  token: string;
  password: string;
};

export type TSetPasswordOption = {
  token: string;
  password: string;
};

const _login: TRequest<TLoginReturn, TLoginOption> = requestCreator<TLoginReturn, TLoginOption>(
  (options) => {
    return new Promise((resolve, reject) => {
      const { username, password } = options || {};
      axiosInstance
        .post(`${process.env.NEXT_PUBLIC_API_URL}/admin/auth/login`, {
          username,
          password,
        })
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          reject(err.response);
        });
    });
  }
);

const _fetchProfile: TRequest<TProfileReturn> = requestCreator<TProfileReturn, unknown>(() => {
  return new Promise((resolve) => {
    resolve(axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/auth/profile`));
  });
});

const _forgotPassword: TRequest<TForgotPasswordReturn, string> = requestCreator<
  TForgotPasswordReturn,
  string
>((email: string) => {
  return new Promise((resolve, reject) => {
    axiosInstance
      .post(`${process.env.NEXT_PUBLIC_API_URL}/admin/auth/forgot-password`, { email })
      .then((response) => {
        resolve(response);
      })
      .catch((err) => {
        reject(err.response);
      });
  });
});

const _resetPassword: TRequest<unknown, TResetPasswordOption> = requestCreator<
  unknown,
  TResetPasswordOption
>((options: TResetPasswordOption) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/admin/auth/reset-password`, options)
    );
  });
});
const _checkResetPasswordToken: TRequest<any, string> = requestCreator<any, string>((token) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.get(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/auth/check-forgot-password-token`,
        {
          params: { token },
        }
      )
    );
  });
});

const _setPassword: TRequest<unknown, TSetPasswordOption> = requestCreator<
  unknown,
  TSetPasswordOption
>((options: TSetPasswordOption) => {
  return new Promise((resolve) => {
    resolve(
      axiosInstance.post(`${process.env.NEXT_PUBLIC_API_URL}/admin/auth/reset-password`, options)
    );
  });
});

const _fetchResetPasswordToken: TRequest<unknown, string> = requestCreator<unknown, string>(
  (token: string) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/auth/check-token`, {
          params: { token },
        })
      );
    });
  }
);

const _fetchSetPasswordToken: TRequest<unknown, string> = requestCreator<unknown, string>(
  (token: string) => {
    return new Promise((resolve) => {
      resolve(
        axiosInstance.get(`${process.env.NEXT_PUBLIC_API_URL}/auth/check-token`, {
          params: { token },
        })
      );
    });
  }
);

const _refreshToken: TRequest<TLoginReturn, string> = requestCreator<TLoginReturn, string>(
  (refreshToken: string) => {
    return new Promise((resolve, reject) => {
      axiosInstance
        .post(`${process.env.NEXT_PUBLIC_API_URL}/auth/refresh-token`, {
          refreshToken,
        })
        .then((data) => {
          resolve(data);
        })
        .catch((err) => {
          reject(err.response);
        });
    });
  }
);

const login = attachAbortController<TLoginReturn, TLoginOption>(_login);
const fetchProfile = attachAbortController<TProfileReturn>(_fetchProfile);
const forgotPassword = attachAbortController<TForgotPasswordReturn, string>(_forgotPassword);
const resetPassword = attachAbortController<unknown, TResetPasswordOption>(_resetPassword);
const checkResetPasswordToken = attachAbortController<any, string>(_checkResetPasswordToken);
const setPassword = attachAbortController<unknown, TSetPasswordOption>(_setPassword);
const fetchResetPasswordToken = attachAbortController<unknown, string>(_fetchResetPasswordToken);
const fetchSetPasswordToken = attachAbortController<unknown, string>(_fetchSetPasswordToken);
const refreshToken = attachAbortController<TLoginReturn, string>(_refreshToken);

const authAPI = {
  login,
  fetchProfile,
  forgotPassword,
  resetPassword,
  checkResetPasswordToken,
  setPassword,
  fetchResetPasswordToken,
  fetchSetPasswordToken,
  refreshToken,
};

export default authAPI;
