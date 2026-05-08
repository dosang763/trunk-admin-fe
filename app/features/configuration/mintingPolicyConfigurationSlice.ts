import { CaseReducer, createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { mapMintingPolicyData, TMintingPolicyData } from "../../classes/MintingPolicy";
import { TOAST_MESSAGE } from "../../constants/constant";
import { toastMessageActions } from "../toastMessage/toastMessageSlice";
import mintingPolicyAPI, { TReturnMintingPolicyAPI } from "./mintingPolicyAPI";

type InitState = {
  firstUpdateList: TMintingPolicyData[];
  list: TMintingPolicyData[];
};
const initialState: InitState = {
  firstUpdateList: [],
  list: [],
};

const _setMintingPolicy: CaseReducer<InitState, PayloadAction<TMintingPolicyData[]>> = (
  state,
  action
) => {
  state.list = action.payload;
};

const fetchInformation = createAsyncThunk("mintingPolicyConfiguration/fetch", async () => {
  const res: TReturnMintingPolicyAPI = await mintingPolicyAPI.fetchMintingPolicy({});
  return res.data;
});
const updateInformation = createAsyncThunk(
  "mintingPolicyConfiguration/update",
  async (list: TMintingPolicyData, thunkAPI) => {
    //convert string to number
    const data = {
      ...list,
      baseMintingCost: Number(list.baseMintingCost),
      feePerMint: Number(list.feePerMint),
      maximumMintingTimePerCharacter: Number(list.maximumMintingTimePerCharacter),
    };
    const res = await mintingPolicyAPI.updateMintingPolicy(data);
    if (res.status === 200) {
      thunkAPI.dispatch(toastMessageActions.addToastMessage(TOAST_MESSAGE.SUCCESS));
    }
    return res.data;
  }
);
const mintingtPolicyConfigurationSlice = createSlice({
  name: "mintingPolicyConfiguration",
  initialState,
  reducers: {
    setMintingPolicy: _setMintingPolicy,
  },
  extraReducers: (builder) => {
    builder.addCase(fetchInformation.fulfilled, (state, action) => {
      //Delete zero number after decimal part
      const convertFloatValue = action.payload.map((item) => {
        const { baseMintingCost, feePerMint, ...otherProperty } = item;
        return {
          ...otherProperty,
          baseMintingCost: parseFloat(baseMintingCost.toString()),
          feePerMint: parseFloat(feePerMint.toString()),
        };
      });
      state.list = convertFloatValue.map((item) => mapMintingPolicyData(item));
      state.firstUpdateList = convertFloatValue.map((item) => mapMintingPolicyData(item));
    });
    builder.addCase(updateInformation.fulfilled, (_state, _action) => {
      return;
    });
  },
});

export const mintingPolicyConfigurationActions = mintingtPolicyConfigurationSlice.actions;
export const mintingPolicyConfigurationAsyncActions = {
  fetchInformation,
  updateInformation,
};

export default mintingtPolicyConfigurationSlice.reducer;
