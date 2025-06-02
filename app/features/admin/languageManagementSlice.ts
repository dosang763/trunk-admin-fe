import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import languageManagementAPI from "./languageManagementAPI";
import {
  IAddLanguageManagementRequest,
  ILanguageAddNewData,
  ILanguageManagementRequest,
  TLanguageManagementData,
} from "@/app/shared/types/adminLanguage.type";

export type TMenuManagementState = {
  languageManagementList: TLanguageManagementData[];
  languageAddNew: ILanguageAddNewData[];
};

const initialState: TMenuManagementState = {
  languageManagementList: [],
  languageAddNew: [],
};

const fetchLanguageManagement = createAsyncThunk("get/language-management", async () => {
  const res = await languageManagementAPI.fetchLanguageManagement({});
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

const _createNewLanguage: CaseReducer<TMenuManagementState, PayloadAction<ILanguageAddNewData>> = (
  state,
  action
) => {
  state.languageAddNew.push({ ...action.payload, isEditing: true });
};

const _changeFieldOfLanguage: CaseReducer<
  TMenuManagementState,
  PayloadAction<{ id: number; fieldName: keyof ILanguageAddNewData; value: unknown }>
> = (state, action) => {
  state.languageAddNew = state.languageAddNew.map((item) => {
    if (item.id === action.payload.id) {
      return { ...item, [action.payload.fieldName]: action.payload.value };
    }
    return item;
  });
};

// const _resetMenuManagement: CaseReducer<TMenuManagementState> = (state) => {
//   state.menuManagement = initialState.menuManagement;
// };

// const _setAdminRole: CaseReducer<TMenuManagementState, PayloadAction<TAdminRole>> = (
//   state,
//   action
// ) => {
//   state.adminRole = action.payload;
// };

// const _setSelectAll: CaseReducer<TMenuManagementState, PayloadAction<boolean>> = (
//   state,
//   action
// ) => {
//   state.menuManagement.forEach((_item, index) => {
//     state.menuManagement[index].status = action.payload ? "active" : "inactive";
//   });
// };

// const _resetMenuAllowAdminAccess: CaseReducer<TMenuManagementState> = (state) => {
//   state.menuAllowAdminAccess = initialState.menuAllowAdminAccess;
// };

const languageManagementSlice = createSlice({
  name: "languageManagementSlice",
  initialState,
  reducers: {
    createNewLanguage: _createNewLanguage,
    changeFieldOfLanguage: _changeFieldOfLanguage,
    // resetMenuManagement: _resetMenuManagement,
    // setAdminRole: _setAdminRole,
    // setSelectAll: _setSelectAll,
    // resetMenuAllowAdminAccess: _resetMenuAllowAdminAccess,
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
      })
      .addCase(fetchLanguageManagement.pending, (state) => {})
      .addCase(fetchLanguageManagement.rejected, (state) => {});
    builder
      .addCase(createLanguageManagement.pending, (state) => {})
      .addCase(createLanguageManagement.fulfilled, (state) => {})
      .addCase(createLanguageManagement.rejected, (state) => {});
    builder
      .addCase(updateLanguageManagement.pending, (state) => {})
      .addCase(updateLanguageManagement.fulfilled, (state) => {})
      .addCase(updateLanguageManagement.rejected, (state) => {});
    // builder.addCase(fetchMenuAllowAdminAccess.fulfilled, (state, action) => {
    //   state.menuAllowAdminAccess = action.payload.data;
    // });
  },
});

export const languageManagementActions = languageManagementSlice.actions;
export const languageManagementAsyncActions = {
  fetchLanguageManagement,
  updateLanguageManagement,
  deleteLanguageManagement,
};

export default languageManagementSlice.reducer;
