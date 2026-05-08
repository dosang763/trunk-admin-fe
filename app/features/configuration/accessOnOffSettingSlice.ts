import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { otherStatAsyncActions } from "./otherStatSlice";
import adminSettingAPI, { TSettingAccessPageReturn } from "./adminSettingAPI";
import { SettingGroup, STATUS } from "@/app/utils/enum";
import { IContentDate, TAdminSettingRequest } from "@/app/shared/types/adminSetting.type";
import { TActionStage } from "@/app/classes/API";

export type TAdminSettingAccessPage = {
  group: string;
  id: number | null;
  key: string;
  status: STATUS | null;
  value: string;
};

export type AccessOnOffSettingState = {
  accessOnOffSetting: TAdminSettingAccessPage;
  imageAccessPage: TAdminSettingAccessPage;
  fileImageLocal: File | null;
  bUpdating?: TActionStage;
  settingContentDate: IContentDate[];
};

const initialState: AccessOnOffSettingState = {
  accessOnOffSetting: {
    group: SettingGroup.ACCESS_PAGE,
    id: null,
    key: SettingGroup.ACCESS_PAGE,
    status: null,
    value: "acive",
  },
  imageAccessPage: {
    group: SettingGroup.IMAGE_ACCESS_PAGE,
    id: null,
    key: SettingGroup.IMAGE_ACCESS_PAGE,
    status: null,
    value: "",
  },
  fileImageLocal: null,
  settingContentDate: [],
};

const fetchAdminSettingByGroup = createAsyncThunk("fetch/admin-setting-by-group", async () => {
  const res: TSettingAccessPageReturn = await adminSettingAPI.fetchSettingByGroup({
    group: SettingGroup.ACCESS_PAGE,
  });
  return res.data;
});

const fetchImageAccessPage = createAsyncThunk("fetch/image-access-page", async () => {
  const res: TSettingAccessPageReturn = await adminSettingAPI.fetchSettingByGroup({
    group: SettingGroup.IMAGE_ACCESS_PAGE,
  });
  return res.data;
});

const updateAdminSetting = createAsyncThunk(
  "update/access-page",
  async (options: TAdminSettingRequest) => {
    const res = await adminSettingAPI.updateAdminSetting(options);
    return res;
  }
);

const updateImageAccessPage = createAsyncThunk(
  "update/image-access-page",
  async (data: FormData) => {
    const res = await adminSettingAPI.updateImageAccessPage(data);
    return res;
  }
);

const deleteImageAccessPage = createAsyncThunk("update/delete-image-access-page", async () => {
  const res = await adminSettingAPI.deleteImageAccessPage({});
  return res;
});

const fetchAdminSettingContentDate = createAsyncThunk("fetch/setting-content-date", async () => {
  const res = await adminSettingAPI.fetchAdminSettingContentDate({});
  return res.data;
});

const _setAccessOnOfSetting: CaseReducer<
  AccessOnOffSettingState,
  PayloadAction<TAdminSettingAccessPage>
> = (state, action) => {
  state.accessOnOffSetting = action.payload;
};

const _setFileImageLocal: CaseReducer<AccessOnOffSettingState, PayloadAction<File | null>> = (
  state,
  action
) => {
  state.fileImageLocal = action.payload;
};

const AccessOnOffSettingSlice = createSlice({
  name: "accessOnOffSetting",
  initialState,
  reducers: {
    setAccessOnOfSetting: _setAccessOnOfSetting,
    setFileImageLocal: _setFileImageLocal,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminSettingByGroup.fulfilled, (state, action) => {
        state.accessOnOffSetting = { ...initialState.accessOnOffSetting, ...action.payload.data };
      })
      .addCase(otherStatAsyncActions.fetchOtherStat.rejected, (state) => {
        state.accessOnOffSetting = initialState.accessOnOffSetting;
      })
      .addCase(fetchImageAccessPage.fulfilled, (state, action) => {
        state.imageAccessPage = { ...initialState.imageAccessPage, ...action.payload.data };
      })
      .addCase(fetchImageAccessPage.rejected, (state) => {
        state.imageAccessPage = initialState.imageAccessPage;
      })
      .addCase(updateImageAccessPage.pending, (state) => {
        return;
      })
      .addCase(updateImageAccessPage.fulfilled, (state, action) => {
        state.imageAccessPage.value = action.payload.data.data;
      })
      .addCase(updateImageAccessPage.rejected, (state) => {
        return;
      })

      .addCase(deleteImageAccessPage.fulfilled, (state) => {
        state.imageAccessPage.value = "";
        state.fileImageLocal = null;
        return;
      })

      .addCase(fetchAdminSettingContentDate.pending, (state) => {
        return;
      })
      .addCase(fetchAdminSettingContentDate.fulfilled, (state, action) => {
        state.settingContentDate = action.payload.data;
      })
      .addCase(fetchAdminSettingContentDate.rejected, (state) => {
        state.settingContentDate = [];
        return;
      });
  },
});

export const accessOnOffSettingActions = AccessOnOffSettingSlice.actions;
export const accessOnOffSettingAsyncActions = {
  fetchAdminSettingByGroup,
  fetchImageAccessPage,
  updateAdminSetting,
  updateImageAccessPage,
  deleteImageAccessPage,
  fetchAdminSettingContentDate,
};
export default AccessOnOffSettingSlice.reducer;
