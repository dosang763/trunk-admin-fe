import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  mapItemConfigurationData,
  TDeleteItemConfiguration,
  TItemConfigurationData,
  TRemoveItemImage,
} from "../../classes/ItemConfiguration";
import { TOAST_MESSAGE } from "../../constants/constant";
import { toastMessageActions } from "../toastMessage/toastMessageSlice";
import { boxAsyncActions } from "./boxConfigurationSlice";
import itemConfigurationAPI, { TReturnItemConfigurationAPI } from "./itemConfigurationAPI";
import { FileService, TMultiUploadOptions } from "../../API/FileService";

type InitState = {
  itemType: string;
  isLoading: boolean;
  list: TItemConfigurationData[];
  firstUpdateList: TItemConfigurationData[];
};
type UploadImage = TMultiUploadOptions & {
  index: number;
};
type UpdateItemConfiguration = {
  itemType: string;
  list: TItemConfigurationData[];
};
const initialState: InitState = {
  itemType: "0", // Hat
  isLoading: false,
  list: [],
  firstUpdateList: [],
};

const uploadItemsImage = createAsyncThunk(
  "ItemConfiguration/uploadItemImg",
  async (options: UploadImage) => {
    const res = await FileService.uploadMultiImage(options);
    return { ...res.data, index: options.index };
  }
);

const fetchItemConfiguration = createAsyncThunk("ItemConfiguration/fetch", async (type: string) => {
  const res: TReturnItemConfigurationAPI = await itemConfigurationAPI.fetchItemConfiguration(type);

  return res.data;
});

const updateItemConfiguration = createAsyncThunk(
  "ItemConfiguration/update",
  async (options: UpdateItemConfiguration, thunkAPI) => {
    const data = options.list
      .map((item) => {
        //Remove FakeID
        const { id, ...otherPropertys } = item;
        if (!id) return item;
        return id.toString().includes("fakeID") ? { ...otherPropertys } : item;
      })
      .map((value, i) => {
        //Convert string to number and trim()
        if (i === options.list.length - 1) {
          return {
            ...value,
            minimumBonus: Number(value.minimumBonus),
            maximumBonus: Number(value.maximumBonus),
            upgradeCost: 0,
          };
        }
        return {
          ...value,
          minimumBonus: Number(value.minimumBonus),
          maximumBonus: Number(value.maximumBonus),
          upgradeCost: Number(value.upgradeCost),
        };
      });
    const res = await itemConfigurationAPI.updateItemConfiguration(data);
    if (res.status.toString().startsWith("20")) {
      thunkAPI.dispatch(toastMessageActions.addToastMessage(TOAST_MESSAGE.SUCCESS));
      await thunkAPI.dispatch(
        itemConfigurationAsyncActions.fetchItemConfiguration(options.itemType)
      );
    }
    return res.data;
  }
);

const deleteItemList = createAsyncThunk(
  "ItemConfiguration/delete",
  async (options: TDeleteItemConfiguration, thunkAPI) => {
    try {
      const res = await itemConfigurationAPI.deleteItemConfiguration(options);
      if (res.status.toString().startsWith("20")) {
        thunkAPI.dispatch(toastMessageActions.addToastMessage(TOAST_MESSAGE.DELETE_SUCCESS));
        await thunkAPI.dispatch(boxAsyncActions.getLevelByCategory(options.itemType));
        await thunkAPI.dispatch(boxAsyncActions.getBoxConfigurations());
      }
      return res.data;
    } catch {
      thunkAPI.dispatch(toastMessageActions.addToastMessage(TOAST_MESSAGE.ERROR));
    } finally {
      await thunkAPI.dispatch(
        itemConfigurationAsyncActions.fetchItemConfiguration(options.itemType)
      );
    }
  }
);

const _setItemConfiguration: CaseReducer<InitState, PayloadAction<TItemConfigurationData[]>> = (
  state,
  action
) => {
  state.list = action.payload;
};

const _removeImage: CaseReducer<InitState, PayloadAction<TRemoveItemImage>> = (state, action) => {
  const { index, url } = action.payload;
  state.list[index].itemImageUrls = state.list[index].itemImageUrls.filter(
    (image) => image.url !== url
  );
};
const _removeItem: CaseReducer<InitState, PayloadAction<string | number>> = (state, action) => {
  state.list = state.list.filter((it) => it.id !== action.payload);
};
const _setItemType: CaseReducer<InitState, PayloadAction<string>> = (state, action) => {
  state.itemType = action.payload;
};

const _addNewItem: CaseReducer<InitState, PayloadAction<TItemConfigurationData>> = (
  state,
  action
) => {
  state.list.push(action.payload);
};

const itemConfigurationSystemConfiguration = createSlice({
  name: "ItemConfiguration",
  initialState,
  reducers: {
    setItemConfiguration: _setItemConfiguration,
    setItemType: _setItemType,
    addNewItem: _addNewItem,
    removeImage: _removeImage,
    removeItem: _removeItem,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchItemConfiguration.fulfilled, (state, action) => {
      state.list = action.payload?.map((value) => mapItemConfigurationData(value));
      state.firstUpdateList = action.payload?.map((value) => mapItemConfigurationData(value));
      return;
    });
    builder.addCase(fetchItemConfiguration.rejected, (_state, _action) => {
      return;
    });
    builder.addCase(updateItemConfiguration.fulfilled, (_state, _action) => {
      return;
    });
    builder.addCase(uploadItemsImage.fulfilled, (state, action) => {
      const { index, listPath, listPathThumbnail } = action.payload;
      state.list[index].itemImageUrls = state.list[index].itemImageUrls.concat(
        listPath.map((item, index) => ({
          url: `${process.env.NEXT_PUBLIC_IMAGE_SERVER}/${item}`,
          thumbnailUrl: `${process.env.NEXT_PUBLIC_IMAGE_SERVER}/${listPathThumbnail[index]}`,
        }))
      );
    });
  },
});

export const itemConfigurationActions = itemConfigurationSystemConfiguration.actions;
export const itemConfigurationAsyncActions = {
  fetchItemConfiguration,
  updateItemConfiguration,
  uploadItemsImage,
  deleteItemList,
};

export default itemConfigurationSystemConfiguration.reducer;
