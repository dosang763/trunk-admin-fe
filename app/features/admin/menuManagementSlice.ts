import { ROLE_ADMIN, STATUS } from "@/app/utils/enum";
import { CaseReducer, PayloadAction, createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { TActionStage } from "../../classes/API";
import menuManagementAPI, {
  IMenu,
  TAdminInfo,
  TMenuAllowAdminAccessData,
  TMenuManagementRequest,
  TStatusMenu,
  TStatusMenuRequest,
  TUpdateRoleAdminRequest,
} from "./menuManagementAPI";
import languageManagementAPI from "./languageManagementAPI";
import { TItemLanguageSupportData } from "@/app/shared/types/adminLanguage.type";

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
  valueActiveDetailPage: keyof IMenuState;
};

export interface IMenuState {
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
  children?: ISubMenu[];
}
export type ISubMenu = Omit<IMenuState, "children">;
export type ImenuManagement = Omit<IMenuState, "children"> & { parentLabel: string };
export type TMenuManagementState = {
  menuManagement: ImenuManagement[];
  statusMenu: TStatusMenu[];
  menuAllowAdminAccess: TMenuAllowAdminAccessData[];
  adminInfo: TAdminInfo | null;
  adminRole: ROLE_ADMIN;
  bMenuUpdating?: TActionStage;
  isLoadingMenu?: TActionStage;
  languagesSupport: TItemLanguageSupportData[];
};

const initialState: TMenuManagementState = {
  menuManagement: [],
  statusMenu: [],
  menuAllowAdminAccess: [],
  adminInfo: null,
  adminRole: ROLE_ADMIN.ADMIN,
  isLoadingMenu: "pending",
  languagesSupport: [],
};

const fetchMenuManagement = createAsyncThunk("get/admin-menu-management", async () => {
  const res = await menuManagementAPI.fetchMenuManagement({});
  return res.data.data;
});

const fetchStatusMenuById = createAsyncThunk(
  "get/status-admin-menu-management",
  async (adminId: number) => {
    const res = await menuManagementAPI.fetchStatusMenuById(adminId);
    return res.data.data;
  }
);

const fetchAdminInfoById = createAsyncThunk(
  "get/info-admin-menu-management",
  async (adminId: number) => {
    const res = await menuManagementAPI.fetchAdminInfoById(adminId);
    return res.data.data;
  }
);

const updateStatusMenu = createAsyncThunk(
  "update/status-menu-management",
  async (options: TStatusMenuRequest) => {
    const res = await menuManagementAPI.updateStatusMenu(options);
    return res;
  }
);

const updateRoleAdmin = createAsyncThunk(
  "update/role-admin-menu-management",
  async (options: Partial<TUpdateRoleAdminRequest>) => {
    const res = await menuManagementAPI.updateRoleAdmin(options);
    return res;
  }
);

const updateMenuManagement = createAsyncThunk(
  "update/menu-management",
  async (options: TMenuManagementRequest) => {
    const res = await menuManagementAPI.updateMenuManagement(options);
    return res.data;
  }
);

const fetchMenuAllowAdminAccess = createAsyncThunk(
  "get/menu-allow-admin-access",
  async (adminId: string) => {
    const res = await menuManagementAPI.fetMenuAllowAdminAccess(adminId);
    return res.data;
  }
);

const fetLanguagesSupport = createAsyncThunk("get/languages", async () => {
  const res = await languageManagementAPI.fetchListLanguageSupport({});
  return res.data.data;
});

const _setStatusMenu: CaseReducer<TMenuManagementState, PayloadAction<number>> = (
  state,
  action
) => {
  const indexMenu = state.statusMenu.findIndex((item) => item.menuId === action.payload);
  if (indexMenu !== -1) {
    state.statusMenu[indexMenu].status =
      state.statusMenu[indexMenu].status === STATUS.ACTIVE ? STATUS.INACTIVE : STATUS.ACTIVE;
  } else {
    state.statusMenu.push({
      menuId: action.payload,
      status: STATUS.ACTIVE,
    });
  }
};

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

const _setAdminRole: CaseReducer<TMenuManagementState, PayloadAction<ROLE_ADMIN>> = (
  state,
  action
) => {
  state.adminRole = action.payload;
};

const _setSelectAll: CaseReducer<TMenuManagementState, PayloadAction<boolean>> = (
  state,
  action
) => {
  state.statusMenu = state.menuManagement.map((item) => ({
    menuId: item.id,
    status: action.payload ? STATUS.ACTIVE : STATUS.INACTIVE,
  }));
};

const _resetMenuAllowAdminAccess: CaseReducer<TMenuManagementState> = (state) => {
  state.menuAllowAdminAccess = initialState.menuAllowAdminAccess;
};

const menuManagementSlice = createSlice({
  name: "menuManagementSlice",
  initialState,
  reducers: {
    setStatusMenu: _setStatusMenu,
    setMenuManagement: _setMenuManagement,
    resetMenuManagement: _resetMenuManagement,
    setAdminRole: _setAdminRole,
    setSelectAll: _setSelectAll,
    resetMenuAllowAdminAccess: _resetMenuAllowAdminAccess,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMenuManagement.fulfilled, (state, action) => {
        const newMenu = action.payload.reduce((acc, current) => {
          if (current?.children?.length) {
            current?.children?.forEach((item) => {
              acc.push({ ...item, parentLabel: `[${current.label}]` });
            });
          } else {
            acc.push({ ...current, parentLabel: `[${current.label}]` });
          }
          return acc;
        }, [] as (Omit<IMenu, "children"> & { parentLabel: string })[]);

        state.menuManagement = newMenu;
        state.bMenuUpdating = "fulfilled";
      })
      .addCase(fetchMenuManagement.pending, (state) => {
        state.bMenuUpdating = "pending";
      })
      .addCase(fetchMenuManagement.rejected, (state) => {
        state.bMenuUpdating = "rejected";
      });
    builder
      .addCase(fetchAdminInfoById.fulfilled, (state, action) => {
        state.adminInfo = action.payload;
        state.adminRole = action.payload.role;
        state.bMenuUpdating = "fulfilled";
      })
      .addCase(fetchAdminInfoById.pending, (state) => {
        state.bMenuUpdating = "pending";
      })
      .addCase(fetchAdminInfoById.rejected, (state) => {
        state.bMenuUpdating = "rejected";
      });
    builder
      .addCase(fetchStatusMenuById.fulfilled, (state, action) => {
        state.statusMenu = action.payload.map((item) => ({
          menuId: item.menu.id,
          status: item.status,
        }));
        state.bMenuUpdating = "fulfilled";
      })
      .addCase(fetchStatusMenuById.pending, (state) => {
        state.bMenuUpdating = "pending";
      })
      .addCase(fetchStatusMenuById.rejected, (state) => {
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
    builder
      .addCase(fetchMenuAllowAdminAccess.pending, (state) => {
        state.isLoadingMenu = "pending";
      })
      .addCase(fetchMenuAllowAdminAccess.fulfilled, (state, action) => {
        const menuMap = action.payload.data.map((i) => {
          if (i.children && i.children?.some((item) => item.status === STATUS.ACTIVE)) {
            return { ...i, status: STATUS.ACTIVE };
          } else if (i.children?.length) {
            return { ...i, status: STATUS.INACTIVE };
          }
          return i;
        });
        state.menuAllowAdminAccess = menuMap;
        state.isLoadingMenu = "fulfilled";
      })
      .addCase(fetchMenuAllowAdminAccess.rejected, (state) => {
        state.isLoadingMenu = "rejected";
      });

    builder
      .addCase(fetLanguagesSupport.fulfilled, (state, action) => {
        state.languagesSupport = action.payload;
      })
      .addCase(fetLanguagesSupport.pending, () => {})
      .addCase(fetLanguagesSupport.rejected, () => {});
  },
});

export const menuManagementActions = menuManagementSlice.actions;
export const menuManagementAsyncActions = {
  fetchMenuManagement,
  fetchStatusMenuById,
  fetchAdminInfoById,
  updateStatusMenu,
  updateRoleAdmin,

  updateMenuManagement,
  fetchMenuAllowAdminAccess,
  fetLanguagesSupport,
};

export default menuManagementSlice.reducer;
