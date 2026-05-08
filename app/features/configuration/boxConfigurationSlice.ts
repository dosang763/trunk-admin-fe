import { createSlice, createAsyncThunk, CaseReducer, PayloadAction } from "@reduxjs/toolkit";
import { TOption } from "../../components/bases/SelectBox";
import boxConfigurationAPI, {
  TBoxConfigurationReturn,
  TBoxConfigurationsDelete,
} from "./boxConfigurationAPI";
import itemConfigurationAPI, { TReturnItemConfigurationAPI } from "./itemConfigurationAPI";
import { deFormatCommaNumber } from "../../utils/number";
import { TOAST_MESSAGE } from "../../constants/constant";
import { toastMessageActions } from "../toastMessage/toastMessageSlice";

export interface IBoxConfiguration {
  id?: number;
  itemType?: string;
  levelUnlock?: number | string;
  weight?: number | string;
  openingTime?: number | string;
  openingCost?: number | string;
  costToken?: string;
  openingTimeType?: string;
}

type BoxState = {
  boxList: Array<IBoxConfiguration>;
  errorIndex: Array<number | undefined>;
  duplicateIndex: Record<string, number[]>;
  level: TLevel;
  errorFields: Array<TErrorField | undefined>;
};

type Configuration = {
  boxList: Array<IBoxConfiguration>;
  rowIndex: number;
};

type TLevel = {
  hat: TOption[];
  glass: TOption[];
  clothes: TOption[];
  ring: TOption[];
};

type TErrorField = {
  rowIndex: number;
  key: string;
};

const initialState: BoxState = {
  boxList: [],
  errorIndex: [],
  duplicateIndex: {},
  level: {
    hat: [],
    glass: [],
    clothes: [],
    ring: [],
  },
  errorFields: [],
};

const _setBoxConfigurations: CaseReducer<BoxState, PayloadAction<Array<IBoxConfiguration>>> = (
  state,
  action
) => {
  state.boxList = action.payload;
};

const _setErrorIndex: CaseReducer<BoxState, PayloadAction<Array<number | undefined>>> = (
  state,
  action
) => {
  state.errorIndex = action.payload;
};

const _setErrorFields: CaseReducer<BoxState, PayloadAction<Array<TErrorField | undefined>>> = (
  state,
  action
) => {
  state.errorFields = action.payload;
};

const _addBoxConfiguration: CaseReducer<BoxState, PayloadAction<IBoxConfiguration>> = (
  state,
  action
) => {
  state.boxList = [...state.boxList, action.payload];
};

const _handleChangeConfiguration: CaseReducer<BoxState, PayloadAction<Configuration>> = (
  state,
  action
) => {
  const { boxList, rowIndex } = action.payload;
  state.errorFields = [];
  const convertArr = [...boxList].map((item) => {
    return JSON.stringify({
      itemType: item.itemType,
      levelUnlock: item.levelUnlock,
      // weight: Number(deFormatCommaNumber(item.weight || ""))?.toString(),
      openingTime: Number(deFormatCommaNumber(item.openingTime || ""))?.toString(),
      openingCost: Number(deFormatCommaNumber(item.openingCost || ""))?.toString(),
      costToken: item.costToken,
    });
  });
  const duplicateRow = convertArr
    .map((item, index) => {
      if (item === convertArr[rowIndex]) {
        return index;
      }
    })
    .filter((item) => Number(item) >= 0 && item !== rowIndex);

  if (duplicateRow.length > 0) {
    state.errorIndex = [...new Set([...state.errorIndex, rowIndex])];
  } else if (duplicateRow.length === 0 && state.errorIndex.includes(rowIndex)) {
    state.errorIndex = state.errorIndex.filter((item) => item !== rowIndex);
    delete state.duplicateIndex[rowIndex?.toString() as string];
  }

  state.errorIndex.forEach((item) => {
    const isDuplicate = convertArr.find(
      (arr, index) => Number(item) >= 0 && item !== index && arr === convertArr[item || 0]
    );
    if (!isDuplicate) {
      state.errorIndex = state.errorIndex.filter((i) => i !== item);
      delete state.duplicateIndex[item?.toString() as string];
    } else {
      state.duplicateIndex = {
        ...state.duplicateIndex,
        [item?.toString() as string]: convertArr
          .map((_, index) => index)
          .filter(
            (arr) => Number(item) >= 0 && item !== arr && convertArr[arr] === convertArr[item || 0]
          ),
      };
    }
  });
};

const getBoxConfigurations = createAsyncThunk("box/getConfigurations", async () => {
  try {
    const res: TBoxConfigurationReturn = await boxConfigurationAPI.getBoxConfigurations({});
    return res.data;
  } catch {
    return [];
  }
});

export const getCategoryKey: (type: string) => keyof TLevel = (type: string) => {
  switch (type) {
    case "0":
      return "hat";
    case "1":
      return "glass";
    case "2":
      return "clothes";
    case "3":
      return "ring";
    default:
      return "hat";
  }
};

const getLevelByCategory = createAsyncThunk("box/getLevel", async (type: string) => {
  const res: TReturnItemConfigurationAPI = await itemConfigurationAPI.fetchItemConfiguration(type);

  const options: TOption[] = res.data.map((item) => {
    return {
      label: `Level ${item.level}`,
      value: item.level,
    };
  });

  return {
    key: getCategoryKey(type),
    options,
  };
});

const updateBoxConfigurations = createAsyncThunk(
  "box/updateConfigurations",
  async (boxListParams: Array<IBoxConfiguration>, thunkAPI) => {
    const errors: Array<TErrorField | undefined> = [];
    boxListParams.forEach((item, index) => {
      const validate = Object.entries(item)
        .filter(([key, value]) => key && value === "")
        .map((res) => {
          return {
            rowIndex: index,
            key: res[0],
          };
        });
      if (validate.length > 0) {
        errors.push(...validate);
      }
    });
    if (errors.length > 0) {
      return thunkAPI.dispatch(boxActions.setErrorFields(errors));
    }

    const res = await boxConfigurationAPI.updateBoxConfigurations({
      boxConfigurations: boxListParams,
    });
    if (res.status.toString().startsWith("20")) {
      thunkAPI.dispatch(toastMessageActions.addToastMessage(TOAST_MESSAGE.SUCCESS));
      await thunkAPI.dispatch(boxAsyncActions.getBoxConfigurations());
    }
    return res;
  }
);

const deleteBoxConfigurations = createAsyncThunk(
  "box/deleteConfigurations",
  async (params: TBoxConfigurationsDelete) => {
    const res = await boxConfigurationAPI.deleteBoxConfigurations(params);
    return res;
  }
);

const boxConfigurationSlice = createSlice({
  name: "boxSlice",
  initialState,
  reducers: {
    setBoxConfigurations: _setBoxConfigurations,
    addBoxConfiguration: _addBoxConfiguration,
    setErrorIndex: _setErrorIndex,
    handleChangeConfiguration: _handleChangeConfiguration,
    setErrorFields: _setErrorFields,
  },
  extraReducers: (builder) => {
    builder
      .addCase(getBoxConfigurations.fulfilled, (state, action) => {
        state.boxList = action.payload;
        state.errorFields = [];
        state.errorIndex = [];
      })
      .addCase(getBoxConfigurations.rejected, (state) => {
        state.boxList = [];
      });
    builder
      .addCase(getLevelByCategory.fulfilled, (state, action) => {
        state.level[action.payload.key] = action.payload.options;
      })
      .addCase(getLevelByCategory.rejected, () => {
        return;
      });
    // builder
    //     .addCase(updateBoxConfigurations.fulfilled, (state, action) => {
    //         console.log('update box fulfilled', action.payload);
    //     })
    //     .addCase(updateBoxConfigurations.rejected, (state, action) => {
    //         console.log('update box rejected', action.payload);
    //     });
    // builder
    //     .addCase(deleteBoxConfigurations.fulfilled, (state, action) => {
    //         console.log('delete box fulfilled', action.payload);
    //     })
    //     .addCase(deleteBoxConfigurations.rejected, (state, action) => {
    //         console.log('delete box rejected', action.payload);
    //     });
  },
});

export const boxActions = boxConfigurationSlice.actions;

export const boxAsyncActions = {
  getBoxConfigurations,
  updateBoxConfigurations,
  deleteBoxConfigurations,
  getLevelByCategory,
};

export default boxConfigurationSlice.reducer;
