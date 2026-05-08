import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { ICharacterData, mapCharacterData, TRemoveCharacterImage } from "../../classes/Character";
import { TOAST_MESSAGE } from "../../constants/constant";
import { toastMessageActions } from "../toastMessage/toastMessageSlice";
import characterAttributeAPI, { TReturnCharacterAPI } from "./characterAttributeAPI";
import { isValueInObjectEmpty } from "../../utils/validate";
import { TErrorBadge } from "./badgeConfigurationSlice";
import { FileService, TMultiUploadOptions } from "../../API/FileService";

type InitState = {
  isLoading: boolean;
  list: Array<ICharacterData>;
  error: TErrorBadge;
};

type UploadImage = TMultiUploadOptions & {
  index: number;
};

const initialState: InitState = {
  isLoading: false,
  list: [],
  error: {
    id: undefined,
    field: "",
    message: "",
  },
};

const fetchCharacterAttribute = createAsyncThunk("characterAttribute/fetch", async () => {
  const res: TReturnCharacterAPI = await characterAttributeAPI.fetchCharacterAttribute({});

  return res.data;
});
const updateCharacterAttribute = createAsyncThunk(
  "characterAttribute/update",
  async (list: ICharacterData[], thunkAPI) => {
    //Check empty
    const result = isValueInObjectEmpty(list, [
      { key: "itemImageUrls", validateType: ["isUndefined", "isEmpty"] },
      { key: "maximumEndurance", validateType: ["isEmpty"] },
      { key: "maximumFocus", validateType: ["isEmpty"] },
      { key: "maximumLuck", validateType: ["isEmpty"] },
      { key: "maximumMemory", validateType: ["isEmpty"] },
      { key: "minimumEndurance", validateType: ["isEmpty"] },
      { key: "minimumFocus", validateType: ["isEmpty"] },
      { key: "minimumLuck", validateType: ["isEmpty"] },
      { key: "minimumMemory", validateType: ["isEmpty"] },
    ]);

    if (result.message) {
      thunkAPI.dispatch(characterAttributeActions.setErrCharacter(result));
      return false;
    }

    const data = list.map((value) => {
      const { rarity, itemImageUrls, ...otherPropertys } = value;
      //Convert string to number
      Object.keys(otherPropertys).forEach(
        (key) =>
          (otherPropertys[key as keyof typeof otherPropertys] = Number(
            otherPropertys[key as keyof typeof otherPropertys]
          ))
      );
      return { rarity, itemImageUrls, ...otherPropertys };
    });
    const res = await characterAttributeAPI.updateAttribute(data);
    if (res.status === 200) {
      thunkAPI.dispatch(toastMessageActions.addToastMessage(TOAST_MESSAGE.SUCCESS));
      await thunkAPI.dispatch(characterAttributeAsyncActions.fetchCharacterAttribute());
    }
    return res.data;
  }
);

const uploadCharacterImage = createAsyncThunk(
  "characterAttributeConfiguration/uploadCharacterImage",
  async (options: UploadImage) => {
    const res = await FileService.uploadMultiImage(options);
    return { ...res.data, index: options.index };
  }
);

const _setCharacter: CaseReducer<InitState, PayloadAction<ICharacterData[]>> = (state, action) => {
  state.list = action.payload;
};

const _removeImage: CaseReducer<InitState, PayloadAction<TRemoveCharacterImage>> = (
  state,
  action
) => {
  const { index, url } = action.payload;
  state.list[index].itemImageUrls = state.list[index].itemImageUrls.filter(
    (image) => image.url !== url
  );
};

const _setErrCharacter: CaseReducer<InitState, PayloadAction<TErrorBadge>> = (state, action) => {
  state.error = action.payload;
};

const _resetErrorCharacter: CaseReducer<InitState, PayloadAction> = (state) => {
  state.error = initialState.error;
};

const characterAttributeSystemConfiguration = createSlice({
  name: "characterAttribute",
  initialState,
  reducers: {
    setCharacter: _setCharacter,
    removeImage: _removeImage,
    setErrCharacter: _setErrCharacter,
    resetErrorCharacter: _resetErrorCharacter,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchCharacterAttribute.fulfilled, (state, action) => {
      state.list = action.payload?.map((value) => mapCharacterData(value));
      return;
    });
    builder.addCase(fetchCharacterAttribute.rejected, () => {
      return;
    });
    builder.addCase(updateCharacterAttribute.fulfilled, () => {
      return;
    });
    builder.addCase(uploadCharacterImage.fulfilled, (state, action) => {
      const { index, listPath, listPathThumbnail } = action.payload;
      state.list[index].itemImageUrls = state.list[index].itemImageUrls
        ? state.list[index].itemImageUrls.concat(
            listPath.map((item, index) => ({
              url: `${process.env.NEXT_PUBLIC_IMAGE_SERVER}/${item}`,
              thumbnailUrl: `${process.env.NEXT_PUBLIC_IMAGE_SERVER}/${listPathThumbnail[index]}`,
            }))
          )
        : listPath.map((item, index) => ({
            url: `${process.env.NEXT_PUBLIC_IMAGE_SERVER}/${item}`,
            thumbnailUrl: `${process.env.NEXT_PUBLIC_IMAGE_SERVER}/${listPathThumbnail[index]}`,
          }));
    });
  },
});

export const characterAttributeActions = characterAttributeSystemConfiguration.actions;
export const characterAttributeAsyncActions = {
  fetchCharacterAttribute,
  updateCharacterAttribute,
  uploadCharacterImage,
};

export default characterAttributeSystemConfiguration.reducer;
