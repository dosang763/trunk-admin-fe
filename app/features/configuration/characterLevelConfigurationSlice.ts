import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { LIST_CLASS, mapCharacterLevelData, TCharacterLevelData } from "../../classes/Character";
import { TOAST_MESSAGE } from "../../constants/constant";
import { fillCharacterLevel } from "../../utils/array";
import { toastMessageActions } from "../toastMessage/toastMessageSlice";
import characterLevelAPI, {
  TReturnCharacterLevelAPI,
  TUpdateCharacterLevelAPI,
} from "./characterLevelAPI";

type InitState = {
  loading: boolean;
  firstUpdateList: TCharacterLevelData[];
  firstUpdateMaxLevel: number;
  list: TCharacterLevelData[];
  maxLevel: number;
  isErrorMaxLevel: boolean;
};
const initialState: InitState = {
  loading: false,
  firstUpdateList: [],
  firstUpdateMaxLevel: 0,
  list: [],
  maxLevel: 0,
  isErrorMaxLevel: false,
};
const fetchCharacterLevel = createAsyncThunk("characterLevel/fetch", async () => {
  const res: TReturnCharacterLevelAPI = await characterLevelAPI.fetchCharacterLevel({});
  return res.data;
});

const updateCharacterAttribute = createAsyncThunk(
  "characterAttribute/update",
  async (options: TUpdateCharacterLevelAPI, thunkAPI) => {
    const data = options.data
      .map((item) => {
        //Remove FakeID
        const { id, ...otherPropertys } = item;
        if (!id) return item;
        return id.toString().includes("fakeID") ? { ...otherPropertys } : item;
      })
      .map((value) => {
        const { functionUnlocked, level, earningMultiplier, levelingTimeType, ...otherPropertys } =
          value;
        const convertEarningMultiplier = earningMultiplier.map((ele) => +ele.value);
        if (value.level === 20) {
          otherPropertys.maxGtEarningPerDay = 0;
        }
        //Convert string to number
        Object.keys(otherPropertys).forEach(
          (key) =>
            (otherPropertys[key as keyof typeof otherPropertys] = Number(
              otherPropertys[key as keyof typeof otherPropertys]
            ))
        );
        return {
          ...otherPropertys,
          earningMultiplier: convertEarningMultiplier,
          functionUnlocked,
          level,
          levelingTimeType,
        };
      });
    if (options.maxLevel > 20) return;
    const res = await characterLevelAPI.updateLevel({ maxLevel: options.maxLevel, data });
    if (res.status.toString().startsWith("20")) {
      thunkAPI.dispatch(toastMessageActions.addToastMessage(TOAST_MESSAGE.SUCCESS));
      await thunkAPI.dispatch(characterLevelAsyncActions.fetchCharacterLevel());
    }
    return res.data;
  }
);
const _setCharacter: CaseReducer<InitState, PayloadAction<TCharacterLevelData[]>> = (
  state,
  action
) => {
  state.list = action.payload;
};
const _setMaxLevel: CaseReducer<InitState, PayloadAction<number>> = (state, action) => {
  state.maxLevel = action.payload;
  state.isErrorMaxLevel = +action.payload > 20;
};
const _setMaxLevelWithValidate: CaseReducer<InitState, PayloadAction<number>> = (state, action) => {
  //Prevent enter new lever smaller than original data
  if (action.payload < state.firstUpdateMaxLevel) {
    state.maxLevel = state.firstUpdateMaxLevel;
    state.list = state.firstUpdateList;
    return;
  }

  if (action.payload < 5) {
    state.maxLevel = 5;
  }
  if (action.payload > 50) {
    state.maxLevel = 50;
  }

  if (action.payload > state.list.length) {
    const newLevels = (action.payload > 50 ? 50 : action.payload) - state.list.length;
    const newList = fillCharacterLevel(
      newLevels,
      state.list.length,
      state.list[state.list.length - 1]
    );
    state.list = state.list.concat(newList);
  }
  if (action.payload < state.list.length) {
    state.list = state.list.slice(0, action.payload >= 5 ? action.payload : 5);
  }
};

const characterLevelConfigurationSlice = createSlice({
  name: "characterLevelup",
  initialState,
  reducers: {
    setCharacter: _setCharacter,
    setMaxLevel: _setMaxLevel,
    setMaxLevelWithValidate: _setMaxLevelWithValidate,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchCharacterLevel.pending, (_state, _action) => {
      return;
    });
    builder.addCase(fetchCharacterLevel.fulfilled, (state, action) => {
      const { data, maxLevel } = action.payload;

      //Delete number zero after decimal part
      const convertFloatValue = data.map((item) => {
        const {
          rtCost,
          gtCost,
          maxGtEarningPerDay,
          maxRtEarningPerDay,
          earningMultiplier,
          levelingTimeType,
          ...otherProperty
        } = item;
        const newEarningMultiplier = earningMultiplier.map((ele, index) => {
          return {
            type: LIST_CLASS[index],
            value: ele,
          };
        });
        return {
          ...otherProperty,
          rtCost: parseFloat(rtCost.toString()),
          gtCost: parseFloat(gtCost.toString()),
          maxGtEarningPerDay: parseFloat(maxGtEarningPerDay.toString()),
          maxRtEarningPerDay: parseFloat(maxRtEarningPerDay.toString()),
          earningMultiplier: [...newEarningMultiplier],
          levelingTimeType,
        };
      });

      state.list = convertFloatValue.map((value) => mapCharacterLevelData(value));
      state.firstUpdateList = convertFloatValue.map((value) => mapCharacterLevelData(value));
      state.maxLevel = maxLevel;
      state.firstUpdateMaxLevel = maxLevel;
      return;
    });
  },
});

export const characterLevelActions = characterLevelConfigurationSlice.actions;
export const characterLevelAsyncActions = {
  fetchCharacterLevel,
  updateCharacterAttribute,
};

export default characterLevelConfigurationSlice.reducer;
