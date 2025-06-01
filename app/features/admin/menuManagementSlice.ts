import { CaseReducer, PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import menuManagementAPI, { TMenuManagementRequest } from "./menuManagementAPI";
import { TActionStage } from "../../classes/API";

export type TAdminRole = "0" | "1";
export type TStatus = "inactive" | "active";

export type TSectionsPage =
  | "[Stats]"
  | "[User Management]"
  | "[Transaction]"
  | "[Customer Service]"
  | "[System Configuration]"
  | "[Claim Requests]"
  | "[Admin Management]"
  | "[Event]";

export type TDataMenu = {
  sections: TSectionsPage;
  labelDetailPage: string;
  valueActiveDetailPage: keyof IMenu;
};

export interface IMenu {
  id: number;
  createdAt: string;
  updatedAt: string;
  deletedAt: null;
  key: string;
  label: string;
  icon: string;
  route: string;
  order: number;
  status: string;
  parentId: number;
  children: ISubMenu[];
}

export type ISubMenu = Omit<IMenu, "children">;

export type TMenuManagementState = {
  menuManagement: IMenu[];
  menuAllowAdminAccess: IMenu[];
  adminRole: TAdminRole;
  bMenuUpdating?: TActionStage;
};

const initialState: TMenuManagementState = {
  menuManagement: [],
  menuAllowAdminAccess: [],
  adminRole: "0",
};

const fetchMenuManagement = createAsyncThunk("get/menu-management", async (adminId: number) => {
  const res = await menuManagementAPI.fetchMenuManagement(adminId);
  return res.data;
});

const updateMenuManagement = createAsyncThunk(
  "update/menu-management",
  async (options: TMenuManagementRequest) => {
    const res = await menuManagementAPI.updateMenuManagement(options);
    return res.data;
  }
);

const fetchMenuAllowAdminAccess = createAsyncThunk("get/menu-allow-admin-access", async () => {
  const res = await menuManagementAPI.fetMenuAllowAdminAccess({});
  return res.data;
});

const _setMenuManagement: CaseReducer<TMenuManagementState, PayloadAction<number>> = (
  state,
  action
) => {
  state.menuManagement[action.payload].status =
    state.menuManagement[action.payload].status === "active" ? "inactive" : "active";
};

const _resetMenuManagement: CaseReducer<TMenuManagementState> = (state) => {
  state.menuManagement = initialState.menuManagement;
};

const _setAdminRole: CaseReducer<TMenuManagementState, PayloadAction<TAdminRole>> = (
  state,
  action
) => {
  state.adminRole = action.payload;
};

const _setSelectAll: CaseReducer<TMenuManagementState, PayloadAction<boolean>> = (
  state,
  action
) => {
  state.menuManagement.forEach((_item, index) => {
    state.menuManagement[index].status = action.payload ? "active" : "inactive";
  });
};

const _resetMenuAllowAdminAccess: CaseReducer<TMenuManagementState> = (state) => {
  state.menuAllowAdminAccess = initialState.menuAllowAdminAccess;
};

const menuManagementSlice = createSlice({
  name: "menuManagementSlice",
  initialState,
  reducers: {
    setMenuManagement: _setMenuManagement,
    resetMenuManagement: _resetMenuManagement,
    setAdminRole: _setAdminRole,
    setSelectAll: _setSelectAll,
    resetMenuAllowAdminAccess: _resetMenuAllowAdminAccess,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMenuManagement.fulfilled, (state, action) => {
        state.menuManagement = action.payload;
        state.bMenuUpdating = "fulfilled";
      })
      .addCase(fetchMenuManagement.pending, (state) => {
        state.bMenuUpdating = "pending";
      })
      .addCase(fetchMenuManagement.rejected, (state) => {
        state.bMenuUpdating = "rejected";
      });
    builder
      .addCase(updateMenuManagement.pending, (state) => {
        state.bMenuUpdating = "pending";
      })
      .addCase(updateMenuManagement.fulfilled, (state) => {
        state.bMenuUpdating = "fulfilled";
      })
      .addCase(updateMenuManagement.rejected, (state) => {
        state.bMenuUpdating = "rejected";
      });
    builder.addCase(fetchMenuAllowAdminAccess.fulfilled, (state, action) => {
      console.log(action.payload.data);

      state.menuAllowAdminAccess = action.payload.data;
    });
  },
});

export const menuManagementActions = menuManagementSlice.actions;
export const menuManagementAsyncActions = {
  fetchMenuManagement,
  updateMenuManagement,
  fetchMenuAllowAdminAccess,
};

export default menuManagementSlice.reducer;
