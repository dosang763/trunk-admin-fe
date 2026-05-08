import { CaseReducer, PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { TActionStage, TError } from "../../classes/API";
import privacyPolicyAPI, {
  TDeleteItemListPrivacyPolicy,
  TPrivacyPolicyRegistrationBody,
  TPrivacyPolicyRegistrationByIdBody,
  TPrivacyPolicyRequest,
  TPrivacyPolicyRequestById,
} from "./privacyPolicyAPI";

export interface IFiltersPrivacyPolicy {
  type: "policy";
}

export interface IPrivacyPolicy {
  id: number;
  title: string;
  uniqueIdentifierName: string;
  name: string;
  content: string;
  status: "active" | "inactive";
  createdAt: string;
}

type TPrivacyPolicyState = {
  privacyPolicyList: IPrivacyPolicy[];
  registrationData: TPrivacyPolicyRegistrationByIdBody;
  bUpdating?: TActionStage;
  bAdding?: TActionStage;
  bDeleting?: TActionStage;
  loading: boolean;
};

const initialState: TPrivacyPolicyState = {
  privacyPolicyList: [],
  registrationData: {
    id: -1,
    name: "",
    title: "",
    uniqueIdentifierName: "",
    content: "",
    status: "active",
    type: "policy",
    createdAt: "",
  },
  loading: true,
};

const fetchPrivacyPolicyList = createAsyncThunk(
  "fetch/PrivacyPolicyList",
  async (options: TPrivacyPolicyRequest, { rejectWithValue }) => {
    const res = await privacyPolicyAPI
      .getListPrivacyPolicy({ ...options })
      .then((res) => res.data)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  },
);

const deletePrivacyPolicy = createAsyncThunk(
  "delete/PrivacyPolicy",
  async (options: TDeleteItemListPrivacyPolicy, { rejectWithValue }) => {
    const res = await privacyPolicyAPI
      .deleteItemListPrivacyPolicy({ ...options })
      .then((res) => res)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  },
);

const addPrivacyPolicy = createAsyncThunk(
  "add/PrivacyPolicy",
  async (body: TPrivacyPolicyRegistrationBody, { rejectWithValue }) => {
    const res = await privacyPolicyAPI
      .addPrivacyPolicy(body)
      .then((res) => res)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  },
);

const updatePrivacyPolicy = createAsyncThunk(
  "update/PrivacyPolicy",
  async (body: TPrivacyPolicyRegistrationByIdBody, { rejectWithValue }) => {
    const res = await privacyPolicyAPI
      .updatePrivacyPolicy(body)
      .then((res) => res)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  },
);

const fetchPrivacyPolicyById = createAsyncThunk(
  "fetch/PrivacyPolicyById",
  async (params: TPrivacyPolicyRequestById, { rejectWithValue }) => {
    const res = await privacyPolicyAPI
      .getPrivacyPolicyById(params)
      .then((res) => res.data)
      .catch((err) => {
        const error: TError = {
          status: err.response?.status,
        };
        return rejectWithValue({ error });
      });
    return res;
  },
);

const _resetState: CaseReducer<TPrivacyPolicyState> = (state) => {
  state.privacyPolicyList = initialState.privacyPolicyList;
  state.registrationData = initialState.registrationData;
  state.loading = true;
};

const _resetAdding: CaseReducer<TPrivacyPolicyState> = (state) => {
  state.bAdding = undefined;
};

const _resetUpdating: CaseReducer<TPrivacyPolicyState> = (state) => {
  state.bUpdating = undefined;
};

const _resetDeleting: CaseReducer<TPrivacyPolicyState> = (state) => {
  state.bDeleting = undefined;
};

const _setLoading: CaseReducer<TPrivacyPolicyState, PayloadAction<boolean>> = (state, action) => {
  state.loading = action.payload;
};

const privacyPolicySlice = createSlice({
  name: "privacyPolicySlice",
  initialState,
  reducers: {
    resetState: _resetState,
    resetAdding: _resetAdding,
    resetUpdating: _resetUpdating,
    resetDeleting: _resetDeleting,
    setLoading: _setLoading,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchPrivacyPolicyList.fulfilled, (state, action) => {
        state.privacyPolicyList = action.payload;
        state.loading = false;
      })
      .addCase(fetchPrivacyPolicyList.rejected, (state) => {
        state.privacyPolicyList = initialState.privacyPolicyList;
        state.loading = initialState.loading;
      });
    builder
      .addCase(addPrivacyPolicy.fulfilled, (state) => {
        state.bAdding = "fulfilled";
      })
      .addCase(addPrivacyPolicy.rejected, (state) => {
        state.bAdding = "rejected";
      });
    builder
      .addCase(updatePrivacyPolicy.fulfilled, (state) => {
        state.bUpdating = "fulfilled";
      })
      .addCase(updatePrivacyPolicy.rejected, (state) => {
        state.bUpdating = "rejected";
      });
    builder
      .addCase(deletePrivacyPolicy.fulfilled, (state) => {
        state.bDeleting = "fulfilled";
      })
      .addCase(deletePrivacyPolicy.rejected, (state) => {
        state.bDeleting = "rejected";
      });
    builder
      .addCase(fetchPrivacyPolicyById.fulfilled, (state, action) => {
        state.registrationData = action.payload;
      })
      .addCase(fetchPrivacyPolicyById.rejected, (state) => {
        state.registrationData = initialState.registrationData;
      });
  },
});

export const privacyPolicyActions = privacyPolicySlice.actions;
export const privacyPolicyAsyncActions = {
  fetchPrivacyPolicyList,
  deletePrivacyPolicy,
  addPrivacyPolicy,
  updatePrivacyPolicy,
  fetchPrivacyPolicyById,
};

export default privacyPolicySlice.reducer;
