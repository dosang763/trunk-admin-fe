import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import dayjs from "dayjs";
import {
  IAddSubscriptionRequest,
  ISubscriptionAddNewData,
  ISubscriptionManagementState,
  IUpdateSubscriptionRequest,
} from "./types";
import { AxiosError } from "axios";
import subscriptionAPI from "./subscriptionAPI";

export type TSubscriptiontState = {
  subscriptionList: ISubscriptionManagementState[];
  subscriptionAddNew: ISubscriptionAddNewData[];
  loading: boolean;
};

const initialState: TSubscriptiontState = {
  subscriptionList: [],
  subscriptionAddNew: [],
  loading: false,
};

const getSubscriptionList = createAsyncThunk(
  "content/getSubscriptionList",
  async (_, { rejectWithValue }) => {
    try {
      const response = await subscriptionAPI.fetchSubscription({});
      return response.data.data;
    } catch (err) {
      if (err instanceof AxiosError) {
        return rejectWithValue(err.response?.data);
      }
      return rejectWithValue(err);
    }
  }
);
const createSubscription = createAsyncThunk(
  "content/createSubscription",
  async (options: IAddSubscriptionRequest, { rejectWithValue }) => {
    try {
      await subscriptionAPI.createSubscription(options);
    } catch (err) {
      if (err instanceof AxiosError) {
        return rejectWithValue(err.response?.data);
      }
      return rejectWithValue(err);
    }
  }
);
const updateSubscription = createAsyncThunk(
  "content/updateSubscription",
  async (options: IUpdateSubscriptionRequest, { rejectWithValue }) => {
    try {
      await subscriptionAPI.updateSubscription(options);
    } catch (err) {
      if (err instanceof AxiosError) {
        return rejectWithValue(err.response?.data);
      }
      return rejectWithValue(err);
    }
  }
);
const deleteSubscription = createAsyncThunk(
  "content/deleteSubscription",
  async (id: number, { rejectWithValue }) => {
    try {
      await subscriptionAPI.deleteSubscription(id);
    } catch (err) {
      if (err instanceof AxiosError) {
        return rejectWithValue(err.response?.data);
      }
      return rejectWithValue(err);
    }
  }
);
const _createNewSubscription: CaseReducer<
  TSubscriptiontState,
  PayloadAction<ISubscriptionAddNewData>
> = (state, action) => {
  state.subscriptionList.push({ ...action.payload, action: "add" });
};
const _changeFieldOfSubscription: CaseReducer<
  TSubscriptiontState,
  PayloadAction<{ id: number; fieldName: keyof ISubscriptionAddNewData; value: unknown }>
> = (state, action) => {
  state.subscriptionList = state.subscriptionList.map((item) => {
    if (item.id === action.payload.id) {
      return {
        ...item,
        [action.payload.fieldName]: action.payload.value,
      };
    }
    return item;
  });
};
const _changeMultiFieldSubscription: CaseReducer<
  TSubscriptiontState,
  PayloadAction<{ id: number; data: Partial<ISubscriptionManagementState> }>
> = (state, action) => {
  state.subscriptionList = state.subscriptionList.map((item) => {
    if (item.id === action.payload.id) {
      return {
        ...item,
        ...action.payload.data,
      };
    }
    return item;
  });
};
const _registerSubscription: CaseReducer<TSubscriptiontState, PayloadAction<{ id: number }>> = (
  state,
  action
) => {
  state.subscriptionList = state.subscriptionList.map((item) => {
    if (item.id === action.payload.id) {
      return {
        ...item,
        action: "registered",
        createdAt: dayjs().toString(),
      };
    }
    return item;
  });
};
const _deleteLocalSubscription: CaseReducer<TSubscriptiontState, PayloadAction<{ id: number }>> = (
  state,
  action
) => {
  const index = state.subscriptionList.findIndex((item) => item.id === action.payload.id);

  if (index > -1 && state.subscriptionList[index]?.action !== "registered") {
    state.subscriptionList[index].action = "delete";
  } else {
    state.subscriptionList = state.subscriptionList.filter((item) => item.id !== action.payload.id);
  }
};

const subscriptionSlice = createSlice({
  name: "subscriptionSlice",
  initialState,
  reducers: {
    createNewSubscription: _createNewSubscription,
    changeFieldOfSubscription: _changeFieldOfSubscription,
    registerSubscription: _registerSubscription,
    deleteLocalSubscription: _deleteLocalSubscription,
    changeMultiFieldSubscription: _changeMultiFieldSubscription,
  },
  extraReducers: (builder) => {
    builder
      .addCase(getSubscriptionList.fulfilled, (state, action) => {
        state.subscriptionList = action.payload;
        state.loading = false;
      })
      .addCase(getSubscriptionList.pending, (state) => {
        state.loading = true;
      })
      .addCase(getSubscriptionList.rejected, (_state) => {});
    builder
      .addCase(createSubscription.fulfilled, () => {})
      .addCase(createSubscription.pending, () => {})
      .addCase(createSubscription.rejected, () => {});
  },
});

export const subscriptionActions = subscriptionSlice.actions;
export const subscriptionAsyncActions = {
  getSubscriptionList,
  createSubscription,
  updateSubscription,
  deleteSubscription,
};

export default subscriptionSlice.reducer;
