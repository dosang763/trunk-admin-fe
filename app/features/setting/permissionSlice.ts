import { createSlice, CaseReducer, PayloadAction } from "@reduxjs/toolkit";

type PermissionState = {
  bMintingCharacter: boolean;
  bLevelUpCharacter: boolean;
  bListCharacterOnMarket: boolean;
  bPurchaseCharacter: boolean;
  bMakeAnOfferCharacter: boolean;
  bUpgradeEquipment: boolean;
  bListEquipmentOnMarket: boolean;
  bPurchaseEquipment: boolean;
  bMakeAnOfferEquipment: boolean;
  bAllowReadToEarn: boolean;
};

const initialState: PermissionState = {
  bMintingCharacter: false,
  bLevelUpCharacter: false,
  bListCharacterOnMarket: false,
  bPurchaseCharacter: false,
  bMakeAnOfferCharacter: false,
  bUpgradeEquipment: false,
  bListEquipmentOnMarket: false,
  bPurchaseEquipment: false,
  bMakeAnOfferEquipment: false,
  bAllowReadToEarn: false,
};

const _toggleMintingCharacter: CaseReducer<PermissionState, PayloadAction<boolean | undefined>> = (
  state,
  action,
) => {
  state.bMintingCharacter = action.payload ?? !state.bMintingCharacter;
};

const _toggleLevelUpCharacter: CaseReducer<PermissionState, PayloadAction<boolean | undefined>> = (
  state,
  action,
) => {
  state.bLevelUpCharacter = action.payload ?? !state.bLevelUpCharacter;
};

const _toggleListCharacterOnMarket: CaseReducer<
  PermissionState,
  PayloadAction<boolean | undefined>
> = (state, action) => {
  state.bListCharacterOnMarket = action.payload ?? !state.bListCharacterOnMarket;
};

const _togglePurchaseCharacter: CaseReducer<PermissionState, PayloadAction<boolean | undefined>> = (
  state,
  action,
) => {
  state.bPurchaseCharacter = action.payload ?? !state.bPurchaseCharacter;
};

const _toggleMakeAnOfferCharacter: CaseReducer<
  PermissionState,
  PayloadAction<boolean | undefined>
> = (state, action) => {
  state.bMakeAnOfferCharacter = action.payload ?? !state.bMakeAnOfferCharacter;
};

const _toggleUpgradeEquipment: CaseReducer<PermissionState, PayloadAction<boolean | undefined>> = (
  state,
  action,
) => {
  state.bUpgradeEquipment = action.payload ?? !state.bUpgradeEquipment;
};

const _toggleListEquipmentOnMarket: CaseReducer<
  PermissionState,
  PayloadAction<boolean | undefined>
> = (state, action) => {
  state.bListEquipmentOnMarket = action.payload ?? !state.bListEquipmentOnMarket;
};

const _togglePurchaseEquipment: CaseReducer<PermissionState, PayloadAction<boolean | undefined>> = (
  state,
  action,
) => {
  state.bPurchaseEquipment = action.payload ?? !state.bPurchaseEquipment;
};

const _toggleMakeAnOfferEquipment: CaseReducer<
  PermissionState,
  PayloadAction<boolean | undefined>
> = (state, action) => {
  state.bMakeAnOfferEquipment = action.payload ?? !state.bMakeAnOfferEquipment;
};

const _toggleAllowReadToEarn: CaseReducer<PermissionState, PayloadAction<boolean | undefined>> = (
  state,
  action,
) => {
  state.bAllowReadToEarn = action.payload ?? !state.bAllowReadToEarn;
};

const _toggleUserPermissionFetched: CaseReducer<PermissionState, PayloadAction<PermissionState>> = (
  state,
  action,
) => {
  state.bAllowReadToEarn = action.payload.bAllowReadToEarn;
  state.bLevelUpCharacter = action.payload.bLevelUpCharacter;
  state.bListCharacterOnMarket = action.payload.bListCharacterOnMarket;
  state.bListEquipmentOnMarket = action.payload.bListEquipmentOnMarket;
  state.bMakeAnOfferCharacter = action.payload.bMakeAnOfferCharacter;
  state.bMakeAnOfferEquipment = action.payload.bMakeAnOfferEquipment;
  state.bMintingCharacter = action.payload.bMintingCharacter;
  state.bPurchaseCharacter = action.payload.bPurchaseCharacter;
  state.bPurchaseEquipment = action.payload.bPurchaseEquipment;
  state.bUpgradeEquipment = action.payload.bUpgradeEquipment;
};

const PermissionSlice = createSlice({
  name: "permissionSlice",
  initialState,
  reducers: {
    toggleMintingCharacter: _toggleMintingCharacter,
    toggleLevelUpCharacter: _toggleLevelUpCharacter,
    toggleListCharacterOnMarket: _toggleListCharacterOnMarket,
    togglePurchaseCharacter: _togglePurchaseCharacter,
    toggleMakeAnOfferCharacter: _toggleMakeAnOfferCharacter,
    toggleUpgradeEquipment: _toggleUpgradeEquipment,
    toggleListEquipmentOnMarket: _toggleListEquipmentOnMarket,
    togglePurchaseEquipment: _togglePurchaseEquipment,
    toggleMakeAnOfferEquipment: _toggleMakeAnOfferEquipment,
    toggleAllowReadToEarn: _toggleAllowReadToEarn,
    toggleUserPermissionFetched: _toggleUserPermissionFetched,
  },
});

export const permissionSliceAction = PermissionSlice.actions;

export default PermissionSlice.reducer;
