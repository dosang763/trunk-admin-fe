import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { mapBadgeListData, TBadgeListData, TDeleteBadge } from "../../classes/BadgeList";
import { TOAST_MESSAGE } from "../../constants/constant";
import { isValueInObjectEmpty } from "../../utils/validate";
import { toastMessageActions } from "../toastMessage/toastMessageSlice";
import badgeListAPI from "./badgeConfigurationAPI";
import { FileService, TUploadOptions } from "../../API/FileService";

export type TErrorBadge = {
  id: number | string | undefined;
  field: string;
  message: string;
};
type InitState = {
  list: TBadgeListData[];
  loading: boolean;
  error: TErrorBadge;
};
type UploadImage = TUploadOptions & {
  id?: number | string;
};
const uploadBadgeImage = createAsyncThunk(
  "badgeConfiguration/uploadBadgeImg",
  async (options: UploadImage) => {
    const res = await FileService.uploadContentImage({ ...options });
    return { ...res.data, id: options.id };
  }
);

const fetchBadgeList = createAsyncThunk("badgeConfiguration/fetch", async (_, thunkAPI) => {
  const res = await badgeListAPI.fetchBadgeList({});
  if (res.status.toString().startsWith("20")) {
    thunkAPI.dispatch(badgeConfigurationActions.resetErrorBadge());
  }
  return res.data;
});

const deleteBadgeList = createAsyncThunk(
  "badgeConfiguration/delete",
  async (id: TDeleteBadge, thunkAPI) => {
    const res = await badgeListAPI.deleteBadgeList(id);
    if (res.status.toString().startsWith("20")) {
      thunkAPI.dispatch(toastMessageActions.addToastMessage(TOAST_MESSAGE.DELETE_SUCCESS));
      if (!id) return;
      thunkAPI.dispatch(badgeConfigurationActions.removeBadge(id));
    }
    return res.data;
  }
);

const updateBadgeList = createAsyncThunk(
  "badgeConfiguration/update",
  async (options: TBadgeListData[], thunkAPI) => {
    //Check empty

    const result = isValueInObjectEmpty(options, [
      { key: "imageUrl", validateType: ["isEmpty"] },
      { key: "name", validateType: ["isEmpty", "isDuplicate"] },
      { key: "requirementAmount", validateType: ["isEmpty"] },
      { key: "requirementType", validateType: ["isEmpty"] },
      { key: "benefitAmount", validateType: ["isEmpty"] },
      { key: "benefitType", validateType: ["isEmpty"] },
      { key: "claimCost", validateType: ["isEmpty"] },
      { key: "costToken", validateType: ["isEmpty"] },
    ]);

    if (result.message) {
      return thunkAPI.dispatch(badgeConfigurationActions.setErrBadge(result));
    }

    const data = options
      .map((item) => {
        //Remove FakeID
        const { id, ...otherPropertys } = item;
        if (!id) return item;
        return id.toString().includes("fakeID") ? { ...otherPropertys } : item;
      })
      .map((value) => {
        //Convert string to number and trim()
        return {
          ...value,
          name: value.name.trim(),
          requirementAmount: Number(value.requirementAmount),
          benefitAmount: Number(value.benefitAmount),
          claimCost: Number(value.claimCost),
        };
      });
    const res = await badgeListAPI.updateBadgeList(data);
    if (res.status.toString().startsWith("20")) {
      thunkAPI.dispatch(toastMessageActions.addToastMessage(TOAST_MESSAGE.SUCCESS));
      await thunkAPI.dispatch(badgeConfigurationAsyncActions.fetchBadgeList());
    }
    return res.data;
  }
);
const initialState: InitState = {
  list: [],
  loading: false,
  error: {
    id: undefined,
    field: "",
    message: "",
  }, // when click update button -> validate
};

const _setBadgeList: CaseReducer<InitState, PayloadAction<TBadgeListData[]>> = (state, action) => {
  state.list = action.payload;
};

const _addNewBadge: CaseReducer<InitState, PayloadAction<TBadgeListData>> = (state, action) => {
  state.list.push(action.payload);
};

const _setErrBadge: CaseReducer<InitState, PayloadAction<TErrorBadge>> = (state, action) => {
  state.error = action.payload;
};

const _resetErrorBadge: CaseReducer<InitState, PayloadAction> = (state) => {
  state.error = {
    id: undefined,
    field: "",
    message: "",
  };
};

const _removeBadge: CaseReducer<InitState, PayloadAction<number | string>> = (state, action) => {
  state.list = state.list.filter((badge) => badge.id?.toString() !== action.payload.toString());
};

const badgeConfigurationSlice = createSlice({
  name: "badgeConfiguration",
  initialState,
  reducers: {
    setBadgeList: _setBadgeList,
    addNewBadge: _addNewBadge,
    setErrBadge: _setErrBadge,
    resetErrorBadge: _resetErrorBadge,
    removeBadge: _removeBadge,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchBadgeList.fulfilled, (state, action) => {
      //Delete number zero after decimal part
      const convertFloatValue = action.payload.map((item) => {
        const { claimCost, ...otherProperty } = item;
        return {
          ...otherProperty,
          claimCost: parseFloat(claimCost.toString()),
        };
      });
      state.list = convertFloatValue.map((value) => mapBadgeListData(value));
    });
    builder.addCase(uploadBadgeImage.fulfilled, (state, action) => {
      // const { id, path: newImgURL, thumbnailPath } = action.payload;
      // if (id === state.error.id && state.error.field === "imageUrl") {
      //   state.error = {
      //     id: undefined,
      //     field: "",
      //     message: "",
      //   };
      // }
      // const indexOfObj = state.list.findIndex((item) => item.id === id);
      // if (indexOfObj === -1) return;
      // state.list[indexOfObj].imageUrl = `${process.env.NEXT_PUBLIC_IMAGE_SERVER}/${newImgURL}`;
      // state.list[
      //   indexOfObj
      // ].thumbnailUrl = `${process.env.NEXT_PUBLIC_IMAGE_SERVER}/${thumbnailPath}`;
    });
    builder.addCase(updateBadgeList.fulfilled, (_state, _action) => {
      return;
    });
  },
});

export const badgeConfigurationActions = badgeConfigurationSlice.actions;
export const badgeConfigurationAsyncActions = {
  fetchBadgeList,
  uploadBadgeImage,
  updateBadgeList,
  deleteBadgeList,
};

export default badgeConfigurationSlice.reducer;
