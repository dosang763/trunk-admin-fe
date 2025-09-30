import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import languageManagementAPI from "./languageManagementAPI";
import {
  IAddLanguageManagementRequest,
  IDeleteMultiLanguageRequest,
  ILanguageAddNewData,
  ILanguageManagementRequest,
  ILanguageManagementState,
  TItemLanguageSupportData,
} from "@/app/shared/types/adminLanguage.type";
import dayjs from "dayjs";

export type TMenuManagementState = {
  languageManagementList: ILanguageManagementState[];
  fetchListLanguageSupport: TItemLanguageSupportData[];
  languageAddNew: ILanguageAddNewData[];
  loading: boolean;
};

const initialState: TMenuManagementState = {
  languageManagementList: [],
  fetchListLanguageSupport: [],
  languageAddNew: [],
  loading: false,
};

const fetchLanguageManagement = createAsyncThunk("get/language-management", async () => {
  const res = await languageManagementAPI.fetchLanguageManagement({});
  return res.data.data;
});

const fetchListLanguageSupport = createAsyncThunk("get/language-list-management", async () => {
  const res = await languageManagementAPI.fetchListLanguageSupport({});
  return res.data.data;
});

const createLanguageManagement = createAsyncThunk(
  "create/language-management",
  async (options: IAddLanguageManagementRequest) => {
    return await languageManagementAPI.createLanguageManagement(options);
  }
);

const updateLanguageManagement = createAsyncThunk(
  "update/language-management",
  async (options: ILanguageManagementRequest) => {
    return await languageManagementAPI.updateLanguageManagement(options);
  }
);

const deleteLanguageManagement = createAsyncThunk(
  "delete/language-management",
  async (id: number) => {
    return await languageManagementAPI.deleteLanguageManagement(id);
  }
);

const deleteMultiLanguageManagement = createAsyncThunk(
  "delete/multi-language-management",
  async (params: IDeleteMultiLanguageRequest) => {
    return await languageManagementAPI.deleteMultiLanguageManagement(params);
  }
);

const _createNewLanguage: CaseReducer<TMenuManagementState, PayloadAction<ILanguageAddNewData>> = (
  state,
  action
) => {
  state.languageManagementList.push({ ...action.payload, action: "add" });
};

const _changeFieldOfLanguage: CaseReducer<
  TMenuManagementState,
  PayloadAction<{ id: number; fieldName: keyof ILanguageAddNewData; value: unknown }>
> = (state, action) => {
  state.languageManagementList = state.languageManagementList.map((item) => {
    if (item.id === action.payload.id) {
      return {
        ...item,
        [action.payload.fieldName]: action.payload.value,
        action: item.action === "add" ? "add" : "edit",
      };
    }
    return item;
  });
};

const _registerLanguage: CaseReducer<TMenuManagementState, PayloadAction<{ id: number }>> = (
  state,
  action
) => {
  state.languageManagementList = state.languageManagementList.map((item) => {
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

const _deleteLocalLanguage: CaseReducer<TMenuManagementState, PayloadAction<{ id: number }>> = (
  state,
  action
) => {
  const indexLanguage = state.languageManagementList.findIndex(
    (item) => item.id === action.payload.id
  );
  if (
    indexLanguage !== -1 &&
    state.languageManagementList[indexLanguage]?.action !== "registered"
  ) {
    state.languageManagementList[indexLanguage].action = "delete";
  } else {
    state.languageManagementList = state.languageManagementList.filter(
      (item) => item.id !== action.payload.id
    );
  }
};

const languageManagementSlice = createSlice({
  name: "languageManagementSlice",
  initialState,
  reducers: {
    createNewLanguage: _createNewLanguage,
    changeFieldOfLanguage: _changeFieldOfLanguage,
    registerLanguage: _registerLanguage,
    deleteLocalLanguage: _deleteLocalLanguage,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLanguageManagement.fulfilled, (state, action) => {
        const newState = action.payload?.map((item) => {
          return {
            ...item,
            ...item.metadata.reduce((acc, current) => {
              acc[current.key] = current.value;
              return acc;
            }, {} as any),
          };
        });
        state.languageManagementList = newState;
        state.loading = false;
      })
      .addCase(fetchLanguageManagement.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchLanguageManagement.rejected, (_state) => {});
    builder
      .addCase(fetchListLanguageSupport.fulfilled, (state, action) => {
        const newState = action.payload;
        state.fetchListLanguageSupport = newState;
        state.loading = false;
      })
      .addCase(fetchListLanguageSupport.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchListLanguageSupport.rejected, (_state) => {});
    builder
      .addCase(createLanguageManagement.pending, (_state) => {})
      .addCase(createLanguageManagement.fulfilled, (_state) => {})
      .addCase(createLanguageManagement.rejected, (_state) => {});
    builder
      .addCase(updateLanguageManagement.pending, (_state) => {})
      .addCase(updateLanguageManagement.fulfilled, (_state) => {})
      .addCase(updateLanguageManagement.rejected, (_state) => {});
    builder
      .addCase(deleteMultiLanguageManagement.pending, (_state) => {})
      .addCase(deleteMultiLanguageManagement.fulfilled, (_state) => {})
      .addCase(deleteMultiLanguageManagement.rejected, (_state) => {});
  },
});

export const languageManagementActions = languageManagementSlice.actions;
export const languageManagementAsyncActions = {
  fetchLanguageManagement,
  fetchListLanguageSupport,
  createLanguageManagement,
  updateLanguageManagement,
  deleteLanguageManagement,
  deleteMultiLanguageManagement,
};

export default languageManagementSlice.reducer;
