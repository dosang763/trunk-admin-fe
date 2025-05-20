import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { TActionStage, TError } from "../../classes/API";
import termOfUseAPI, {
  TDeleteItemListTermOfUse,
  TTermOfUseRegistrationBody,
  TTermOfUseRegistrationByIdBody,
  TTermOfUseRequest,
  TTermOfUseRequestById,
} from "./termOfUseAPI";

export interface IFiltersTermOfUse {
  type: "faq" | "term" | "policy";
}

export interface ITermOfUse {
  id: number;
  title: string;
  uniqueIdentifierName: string;
  name: string;
  content: string;
  status: "active" | "inactive";
  createdAt: string;
}

type TTermOfUseState = {
  termOfUseList: ITermOfUse[];
  registrationData: TTermOfUseRegistrationByIdBody;
  bUpdating?: TActionStage;
  bAdding?: TActionStage;
  bDeleting?: TActionStage;
  loading: boolean;
};

const initialState: TTermOfUseState = {
  termOfUseList: [],
  registrationData: {
    id: -1,
    name: "",
    title: "",
    uniqueIdentifierName: "",
    content: "",
    status: "active",
    type: "term",
  },
  loading: true,
};

const fetchTermOfUseList = createAsyncThunk(
  "fetch/TermOfUseList",
  async (options: TTermOfUseRequest, { rejectWithValue }) => {
    const res = await termOfUseAPI
      .getListTermOfUse({ ...options })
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

const deleteTermOfUse = createAsyncThunk(
  "delete/TermOfUse",
  async (options: TDeleteItemListTermOfUse, { rejectWithValue }) => {
    const res = await termOfUseAPI
      .deleteItemListTermOfUse({ ...options })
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

const addTermOfUse = createAsyncThunk(
  "add/TermOfUse",
  async (body: TTermOfUseRegistrationBody, { rejectWithValue }) => {
    const res = await termOfUseAPI
      .addTermOfUse(body)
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

const updateTermOfUse = createAsyncThunk(
  "update/TermOfUse",
  async (body: TTermOfUseRegistrationByIdBody, { rejectWithValue }) => {
    const res = await termOfUseAPI
      .updateTermOfUse(body)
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

const fetchTermOfUseById = createAsyncThunk(
  "fetch/TermOfUseById",
  async (params: TTermOfUseRequestById, { rejectWithValue }) => {
    const res = await termOfUseAPI
      .getTermOfUseById(params)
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

const _resetState: CaseReducer<TTermOfUseState> = (state) => {
  state.termOfUseList = initialState.termOfUseList;
  state.registrationData = initialState.registrationData;
  state.bAdding = undefined;
  state.bUpdating = undefined;
  state.bDeleting = undefined;
  state.loading = true;
};

const _resetMessageState: CaseReducer<TTermOfUseState> = (state) => {
  state.bAdding = undefined;
  state.bUpdating = undefined;
  state.bDeleting = undefined;
};

const _setLoading: CaseReducer<TTermOfUseState, PayloadAction<boolean>> = (state, action) => {
  state.loading = action.payload;
};

const termOfUseSlice = createSlice({
  name: "termOfUseSlice",
  initialState,
  reducers: {
    resetState: _resetState,
    setLoading: _setLoading,
    resetMessageState: _resetMessageState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTermOfUseList.fulfilled, (state, action) => {
        state.termOfUseList = action.payload;
        state.loading = false;
      })
      .addCase(fetchTermOfUseList.rejected, (state) => {
        state.termOfUseList = initialState.termOfUseList;
        state.loading = initialState.loading;
      });
    builder
      .addCase(addTermOfUse.fulfilled, (state) => {
        state.bAdding = "fulfilled";
      })
      .addCase(addTermOfUse.rejected, (state) => {
        state.bAdding = "rejected";
      });
    builder
      .addCase(updateTermOfUse.fulfilled, (state) => {
        state.bUpdating = "fulfilled";
      })
      .addCase(updateTermOfUse.rejected, (state) => {
        state.bUpdating = "rejected";
      });
    builder
      .addCase(deleteTermOfUse.fulfilled, (state) => {
        state.bDeleting = "fulfilled";
      })
      .addCase(deleteTermOfUse.rejected, (state) => {
        state.bDeleting = "rejected";
      });
    builder
      .addCase(fetchTermOfUseById.fulfilled, (state, action) => {
        state.registrationData = action.payload;
      })
      .addCase(fetchTermOfUseById.rejected, (state) => {
        state.registrationData = initialState.registrationData;
      });
  },
});

export const termOfUseActions = termOfUseSlice.actions;
export const termOfUseAsyncActions = {
  fetchTermOfUseList,
  deleteTermOfUse,
  addTermOfUse,
  updateTermOfUse,
  fetchTermOfUseById,
};

export default termOfUseSlice.reducer;
