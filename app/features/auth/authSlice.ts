import { CaseReducer, PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { TActionStage, TError } from "../../classes/API";
import { LOCAL_STORAGE_KEYS } from "../../classes/Storage";
import { TRoute } from "../route/routeSlice";
import authAPI, { TLoginOption, TResetPasswordOption, TSetPasswordOption } from "./authAPI";
import jwt from "jsonwebtoken";
import { AxiosError } from "axios";

export type TUser = {
  email: string;
  exp: number;
  iat: number;
  id: number;
  role: string;
  username: string;
};

type Error = {
  type: string;
  message: string;
};

export type TLoginError = {
  username?: string;
  password?: string;
  type?: string;
};

type ForgotPasswordErrors = {
  message?: string;
  conflict?: string;
};

type ForgotPasswordPayload = {
  email: string;
  callback?: () => void;
};

export type TAuthState = {
  bLogging?: TActionStage;
  token?: string;
  refreshToken?: string;
  user?: TUser;
  loginError?: TLoginError;
  loginErrorMessage?: string;
  previousRoute?: TRoute;
  bLoadingForgotPassword?: TActionStage;
  forgotPasswordErrors?: ForgotPasswordErrors;

  bLoadingResetPassword?: TActionStage;
  bResetPasswordTokenExpired: boolean;

  bLoadingSetPassword?: TActionStage;
  bSetPasswordTokenExpired?: boolean;

  bLoadingRefreshToken?: TActionStage;
  bAccessTokenExpired?: boolean;

  bAdminAct?: boolean;
  bFiveMinutesLeft?: boolean;
};

const initialState: TAuthState = {
  bResetPasswordTokenExpired: false,
};

const _setToken: CaseReducer<TAuthState, PayloadAction<string | undefined>> = (state, action) => {
  state.token = action.payload;
};

const _setRefreshToken: CaseReducer<TAuthState, PayloadAction<string | undefined>> = (
  state,
  action
) => {
  state.refreshToken = action.payload;
};

const _setPreviousRoute: CaseReducer<TAuthState, PayloadAction<TRoute>> = (state, action) => {
  state.previousRoute = action.payload;
};

const _clearPreviousRoute: CaseReducer<TAuthState> = (state) => {
  state.previousRoute = undefined;
};

const _resetForgotPasswordErrors: CaseReducer<TAuthState> = (state) => {
  state.forgotPasswordErrors = undefined;
};

const _resetLoginErrors: CaseReducer<TAuthState> = (state) => {
  state.loginError = undefined;
};

const _resetLoginErrorMessage: CaseReducer<TAuthState> = (state) => {
  state.loginErrorMessage = undefined;
};

const _setProfile: CaseReducer<TAuthState, PayloadAction<TUser | undefined>> = (state, action) => {
  state.user = action.payload;
};

const _logout: CaseReducer<TAuthState> = (state) => {
  state.token = undefined;
  state.user = undefined;
  window && window.localStorage.clear();
  state.bAccessTokenExpired = false;
  state.bAdminAct = false;
  state.bFiveMinutesLeft = false;
};

const _resetLoadingResetPassword: CaseReducer<TAuthState> = (state) => {
  state.bLoadingResetPassword = undefined;
};

const _resetPasswordTokenExprired: CaseReducer<TAuthState> = (state) => {
  state.bResetPasswordTokenExpired = false;
};

const _setLoadingSetPassword: CaseReducer<TAuthState> = (state) => {
  state.bLoadingSetPassword = undefined;
};

const _setPasswordTokenExprired: CaseReducer<TAuthState> = (state) => {
  state.bSetPasswordTokenExpired = undefined;
};

const _setLoadingRefreshToken: CaseReducer<TAuthState> = (state) => {
  state.bLoadingRefreshToken = undefined;
};

const _setAccessTokenExpired: CaseReducer<TAuthState, PayloadAction<boolean>> = (state, action) => {
  window.localStorage.setItem(LOCAL_STORAGE_KEYS.expired, JSON.stringify(action.payload));
  state.bAccessTokenExpired = action.payload;
};

const _checkAdminAct: CaseReducer<TAuthState, PayloadAction<boolean>> = (state, action) => {
  state.bAdminAct = action.payload;
};

const _checkFiveMinutesLeft: CaseReducer<TAuthState, PayloadAction<boolean>> = (state, action) => {
  state.bFiveMinutesLeft = action.payload;
};

const login = createAsyncThunk("auth/login", (options: TLoginOption, { rejectWithValue }) => {
  const res = authAPI
    .login(options)
    .then((response) => {
      return {
        ...response.data.data,
        username: options.username,
      };
    })
    .catch((err) => {
      return rejectWithValue(err.data);
    });
  return res;
});

const fetchProfile = createAsyncThunk(
  "auth/profile",
  async (options: unknown, { rejectWithValue }) => {
    const res = await authAPI
      .fetchProfile({})
      .then((response) => {
        return response.data;
      })
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  }
);

const forgotPassword = createAsyncThunk(
  "auth/forgot-password",
  async ({ email, callback }: ForgotPasswordPayload, { rejectWithValue }) => {
    const res = await authAPI
      .forgotPassword(email)
      .then((data) => {
        if (callback) {
          callback();
        }
        return data;
      })
      .catch((err) => {
        return rejectWithValue(err.data);
      });
    return res;
  }
);

const resetPassword = createAsyncThunk(
  "auth/reset-password",
  async (options: TResetPasswordOption) => {
    const res = await authAPI.resetPassword(options);
    return res;
  }
);
const checkResetPasswordToken = createAsyncThunk(
  "auth/checkResetPasswordToken",
  async (token: string, { rejectWithValue }) => {
    try {
      const response = await authAPI.checkResetPasswordToken(token);
      return response;
    } catch (err) {
      if (err instanceof AxiosError) {
        return rejectWithValue(err.response?.data);
      }
      return rejectWithValue(err);
    }
  }
);

const setPassword = createAsyncThunk("auth/set-password", async (options: TSetPasswordOption) => {
  const res = await authAPI.setPassword(options);
  return res;
});

const fetchResetPasswordToken = createAsyncThunk(
  "auth/check-reset-password-token",
  async (token: string) => {
    const res = await authAPI.fetchResetPasswordToken(token);
    return res;
  }
);

const fetchSetPasswordToken = createAsyncThunk(
  "auth/check-set-password-token",
  async (token: string) => {
    const res = await authAPI.fetchSetPasswordToken(token);
    return res;
  }
);

const refreshToken = createAsyncThunk(
  "auth/refresh-token",
  (refreshToken: string, { rejectWithValue }) => {
    const res = authAPI
      .refreshToken(refreshToken)
      .then((response) => {
        return {
          ...response.data,
        };
      })
      .catch((err) => {
        return rejectWithValue(err.data);
      });
    return res;
  }
);

const authSlice = createSlice({
  name: "authSlice",
  initialState,
  reducers: {
    setToken: _setToken,
    setRefreshToken: _setRefreshToken,
    setPreviousRoute: _setPreviousRoute,
    clearPreviousRoute: _clearPreviousRoute,
    logout: _logout,
    setProfile: _setProfile,
    resetForgotPasswordErrors: _resetForgotPasswordErrors,
    resetLoginErrors: _resetLoginErrors,
    resetLoginErrorMessage: _resetLoginErrorMessage,
    resetLoadingResetPassword: _resetLoadingResetPassword,
    resetPasswordTokenExprired: _resetPasswordTokenExprired,
    setLoadingSetPassword: _setLoadingSetPassword,
    setPasswordTokenExprired: _setPasswordTokenExprired,
    setLoadingRefreshToken: _setLoadingRefreshToken,
    setAccessTokenExpired: _setAccessTokenExpired,
    checkAdminAct: _checkAdminAct,
    checkFiveMinutesLeft: _checkFiveMinutesLeft,
  },
  extraReducers: (builder) => {
    builder.addCase(login.pending, (state) => {
      // state.bLogging = "pending";
      state.loginError = undefined;
    });
    builder.addCase(login.fulfilled, (state, action) => {
      state.bLogging = "fulfilled";
      const accessToken = action.payload.access_token;
      const refreshToken = action.payload.refresh_token;
      state.token = accessToken;
      state.refreshToken = refreshToken;
      if (state.user) {
        state.user.username = action.payload.username;
      }
      if (accessToken) {
        const userDecode = jwt.decode(accessToken) as jwt.JwtPayload;
        state.user = userDecode as TUser;
      }

      window && window.localStorage.setItem(LOCAL_STORAGE_KEYS.accessToken, accessToken || "");
      window && window.localStorage.setItem(LOCAL_STORAGE_KEYS.refreshToken, refreshToken || "");
    });
    builder.addCase(login.rejected, (state, action) => {
      state.bLogging = "rejected";
      // const type = (action.payload as Error)?.type;
      const message = (action.payload as Error)?.message;
      state.loginErrorMessage = message;

      // switch (type) {
      //   case "auth/validate/username/exist":
      //     {
      //       state.loginError = {
      //         username: message[0],
      //       };
      //     }
      //     break;
      //   case "auth/validate/password/incorrect":
      //     state.loginError = {
      //       password: message[0],
      //     };
      // }

      state.token = undefined;
      state.refreshToken = undefined;
      // state.loginError = {
      //     username,
      //     password,
      // };
    });
    // builder.addCase(fetchProfile.fulfilled, (state, action) => {
    //   const profile = action.payload;
    //   state.user = profile;
    // });
    // builder.addCase(fetchProfile.rejected, (state) => {
    //   state.user = undefined;
    // });

    builder.addCase(forgotPassword.pending, (state) => {
      state.bLoadingForgotPassword = "pending";
      state.forgotPasswordErrors = undefined;
    });
    builder.addCase(forgotPassword.fulfilled, (state) => {
      state.bLoadingForgotPassword = "fulfilled";
    });
    builder.addCase(forgotPassword.rejected, (state, action) => {
      state.bLoadingForgotPassword = "rejected";
      const message = (action.payload as ForgotPasswordErrors)?.message;
      const conflict = (action.payload as ForgotPasswordErrors)?.conflict;
      state.token = undefined;
      state.refreshToken = undefined;
      state.forgotPasswordErrors = { message, conflict };
    });

    builder.addCase(resetPassword.pending, (state) => {
      state.bLoadingResetPassword = "pending";
    });
    builder.addCase(resetPassword.fulfilled, (state) => {
      state.bLoadingResetPassword = "fulfilled";
    });
    builder.addCase(resetPassword.rejected, (state) => {
      state.bLoadingResetPassword = "rejected";
    });

    builder.addCase(setPassword.pending, (state) => {
      state.bLoadingSetPassword = "pending";
    });
    builder.addCase(setPassword.fulfilled, (state) => {
      state.bLoadingSetPassword = "fulfilled";
    });
    builder.addCase(setPassword.rejected, (state) => {
      state.bLoadingSetPassword = "rejected";
    });

    builder.addCase(fetchSetPasswordToken.fulfilled, (state) => {
      state.bSetPasswordTokenExpired = false;
    });
    builder.addCase(fetchSetPasswordToken.rejected, (state) => {
      state.bSetPasswordTokenExpired = true;
    });
    builder
      .addCase(refreshToken.fulfilled, (state, action) => {
        state.bLoadingRefreshToken = "fulfilled";
        const accessToken = action.payload.data.access_token;
        const refreshToken = action.payload.data.refresh_token;
        state.token = accessToken;
        state.refreshToken = refreshToken;
        window && window.localStorage.setItem(LOCAL_STORAGE_KEYS.accessToken, accessToken || "");
        window && window.localStorage.setItem(LOCAL_STORAGE_KEYS.refreshToken, refreshToken || "");
        window.localStorage.removeItem(LOCAL_STORAGE_KEYS.expired);
        state.bAccessTokenExpired = false;
        state.bAdminAct = false;
        state.bFiveMinutesLeft = false;
      })
      .addCase(refreshToken.pending, (state) => {
        state.bLoadingRefreshToken = "pending";
      })
      .addCase(refreshToken.rejected, (state) => {
        state.bLoadingRefreshToken = "rejected";
        state.token = undefined;
        state.refreshToken = undefined;
        window.localStorage.removeItem(LOCAL_STORAGE_KEYS.expired);
        state.bAccessTokenExpired = false;
        state.bAdminAct = false;
        state.bFiveMinutesLeft = false;
      });
    builder
      .addCase(checkResetPasswordToken.pending, () => {})
      .addCase(checkResetPasswordToken.fulfilled, (state) => {
        state.bResetPasswordTokenExpired = false;
      })
      .addCase(checkResetPasswordToken.rejected, (state) => {
        state.bResetPasswordTokenExpired = true;
      });
  },
});

export const authActions = authSlice.actions;
export const authAsyncActions = {
  login,
  fetchProfile,
  forgotPassword,
  resetPassword,
  setPassword,
  fetchResetPasswordToken,
  fetchSetPasswordToken,
  refreshToken,
  checkResetPasswordToken,
};

export default authSlice.reducer;
