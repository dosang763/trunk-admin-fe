import { AxiosError, AxiosResponse } from "axios";
import cn from "classnames";
import React, { BaseHTMLAttributes, useCallback, useEffect, useState } from "react";
import { REQUEST_STATUS } from "../../features/admin/adminAPI";
import { TUser } from "../../features/auth/authSlice";
import { modalSliceActions } from "../../features/modal/modal";
import { permissionSliceAction } from "../../features/setting/permissionSlice";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import userAPI from "../../features/user/userAPI";
import { useAppDispatch, useAppSelector } from "../../hooks/common";
import { MSG_ERROR } from "../../utils/validation";
import { Button } from "../bases/Button";
import CheckBox from "../bases/CheckBox";
import Modal from "../bases/Modal";
import HalfArrowDownIcon from "../icons/HalfArrowDownIcon";

export interface IPermissionSettingModalProps extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
  onCloseHandler?: () => void;
  propsState?: unknown;
}

export default function PermissionSettingModal({
  container,
  onCloseHandler,
  propsState,
}: IPermissionSettingModalProps): React.ReactElement {
  const dispatch = useAppDispatch();

  const [bCollapseCharacterSetting, setCollapseCharacterSetting] = useState(true);
  const [bCollapseEquipmentSetting, setCollapseEquipmentSetting] = useState(true);
  const [bCollapseReadToEarnSetting, setCollapseReadToEarnSetting] = useState(true);

  const {
    bMintingCharacter,
    bLevelUpCharacter,
    bListCharacterOnMarket,
    bPurchaseCharacter,
    bMakeAnOfferCharacter,
    bUpgradeEquipment,
    bListEquipmentOnMarket,
    bPurchaseEquipment,
    bMakeAnOfferEquipment,
    bAllowReadToEarn,
  } = useAppSelector((state) => state.permission);

  const handleOnMintingCharacterCheckBoxClicked = useCallback(() => {
    dispatch(permissionSliceAction.toggleMintingCharacter());
  }, [dispatch]);

  const handleOnLevelUpCharacterCheckBoxClicked = useCallback(() => {
    dispatch(permissionSliceAction.toggleLevelUpCharacter());
  }, [dispatch]);

  const handleOnListCharacterOnMarketCheckBoxClicked = useCallback(() => {
    dispatch(permissionSliceAction.toggleListCharacterOnMarket());
  }, [dispatch]);

  const handleOnPurchaseCharacterCheckBoxClicked = useCallback(() => {
    dispatch(permissionSliceAction.togglePurchaseCharacter());
  }, [dispatch]);

  const handleOnMakeAnOfferCharacterCheckBoxClicked = useCallback(() => {
    dispatch(permissionSliceAction.toggleMakeAnOfferCharacter());
  }, [dispatch]);

  const handleOnUpgradeEquipmentCheckBoxClicked = useCallback(() => {
    dispatch(permissionSliceAction.toggleUpgradeEquipment());
  }, [dispatch]);

  const handleOnListEquipmentOnMarketCheckBoxClicked = useCallback(() => {
    dispatch(permissionSliceAction.toggleListEquipmentOnMarket());
  }, [dispatch]);

  const handleOnPurchaseEquipmentCheckBoxClicked = useCallback(() => {
    dispatch(permissionSliceAction.togglePurchaseEquipment());
  }, [dispatch]);

  const handleOnMakeAnOfferEquipmentCheckBoxClicked = useCallback(() => {
    dispatch(permissionSliceAction.toggleMakeAnOfferEquipment());
  }, [dispatch]);

  const handleOnAllowReadToEarnCheckBoxClicked = useCallback(() => {
    dispatch(permissionSliceAction.toggleAllowReadToEarn());
  }, [dispatch]);

  const handleClickButtonConfirm = useCallback(async () => {
    try {
      const params = {
        minting: bMintingCharacter,
        levelUpCharacter: bLevelUpCharacter,
        listCharacter: bListCharacterOnMarket,
        purchaseCharacter: bPurchaseCharacter,
        makeCharacterOffer: bMakeAnOfferCharacter,
        upgradeEquipment: bUpgradeEquipment,
        listEquipment: bListEquipmentOnMarket,
        purchaseEquipment: bPurchaseEquipment,
        makeEquipmentOffer: bMakeAnOfferEquipment,
        readToEarn: bAllowReadToEarn,
      };
      const id = (propsState as TUser).id || 0;
      const res = await userAPI.setUserPermission({
        id,
        params,
      });
      if ((res as AxiosResponse).status === REQUEST_STATUS.REQUEST_SUCCESS) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Changes saved",
            description: "All your changes have been saved.",
            type: "success",
          })
        );
        dispatch(modalSliceActions.shiftFromQueue());
      }
    } catch (error) {
      const errorData = (error as AxiosError).response?.data;
      if ((errorData as { type: string })?.type === MSG_ERROR.USER_NOT_EXIST.type) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Update unsuccessfully",
            description: "This account does not exist.",
            type: "danger",
          })
        );
      }
      dispatch(modalSliceActions.shiftFromQueue());
      return;
    }
  }, [
    bAllowReadToEarn,
    bLevelUpCharacter,
    bListCharacterOnMarket,
    bListEquipmentOnMarket,
    bMakeAnOfferCharacter,
    bMakeAnOfferEquipment,
    bMintingCharacter,
    bPurchaseCharacter,
    bPurchaseEquipment,
    bUpgradeEquipment,
    dispatch,
    propsState,
  ]);

  useEffect(() => {
    (async () => {
      if (!propsState) return;
      const id = (propsState as TUser).id || 0;
      try {
        const res = await userAPI.getUserPermission({ id });
        if (res.status === REQUEST_STATUS.REQUEST_SUCCESS) {
          const params = {
            bMintingCharacter: res.data.minting,
            bLevelUpCharacter: res.data.levelUpCharacter,
            bListCharacterOnMarket: res.data.listCharacter,
            bPurchaseCharacter: res.data.purchaseCharacter,
            bMakeAnOfferCharacter: res.data.makeCharacterOffer,
            bUpgradeEquipment: res.data.upgradeEquipment,
            bListEquipmentOnMarket: res.data.listEquipment,
            bPurchaseEquipment: res.data.purchaseEquipment,
            bMakeAnOfferEquipment: res.data.makeEquipmentOffer,
            bAllowReadToEarn: res.data.readToEarn,
          };
          dispatch(permissionSliceAction.toggleUserPermissionFetched(params));
        }
      } catch {
        return;
      }
    })();
  }, [propsState, dispatch]);

  return (
    <Modal onCloseHandler={onCloseHandler} container={container}>
      <div className="w-modal text-[28px] leading-[40px] font-bold mb-3 text-[#171717]">
        Permission setting
      </div>
      <hr></hr>
      <div className="w-modal mt-8">
        <div className="flex flex-col">
          <div
            className={cn(
              "flex flex-row justify-between rounded-lg bg-[#171717] bg-opacity-[0.07] h-14 py-3 px-4",
              "cursor-pointer"
            )}
            onClick={() => setCollapseCharacterSetting(!bCollapseCharacterSetting)}
          >
            <p className="text-[20px] leading-[32px] text-[#171717]/80">Character management</p>
            <HalfArrowDownIcon
              className={cn(
                "fill-icon-dark w-4 transition-all duration-500",
                bCollapseCharacterSetting ? "rotate-0" : "rotate-180"
              )}
            />
          </div>
          <div
            className={cn(
              "flex flex-col transition-all duration-500 overflow-hidden",
              bCollapseCharacterSetting ? "h-0" : "h-[188px]"
            )}
          >
            <div className="flex flex-row mx-4 mb-4 mt-4 justify-between">
              <label className="text-[#171717]/80 text-[16px] leading-[22px]">
                Minting character
              </label>
              <CheckBox
                checked={bMintingCharacter}
                onClick={handleOnMintingCharacterCheckBoxClicked}
              />
            </div>
            <div className="flex flex-row mx-4 mb-4 justify-between">
              <label className="text-[#171717]/80 text-[16px] leading-[22px]">
                Level up character
              </label>
              <CheckBox
                checked={bLevelUpCharacter}
                onClick={handleOnLevelUpCharacterCheckBoxClicked}
              />
            </div>
            <div className="flex flex-row mx-4 mb-4 justify-between">
              <label className="text-[#171717]/80 text-[16px] leading-[22px]">
                List character on market
              </label>
              <CheckBox
                checked={bListCharacterOnMarket}
                onClick={handleOnListCharacterOnMarketCheckBoxClicked}
              />
            </div>
            <div className="flex flex-row mx-4 mb-4 justify-between">
              <label className="text-[#171717]/80 text-[16px] leading-[22px]">
                Purchase character
              </label>
              <CheckBox
                checked={bPurchaseCharacter}
                onClick={handleOnPurchaseCharacterCheckBoxClicked}
              />
            </div>
            <div className="flex flex-row mx-4 justify-between">
              <label className="text-[#171717]/80 text-[16px] leading-[22px]">Make an offer</label>
              <CheckBox
                checked={bMakeAnOfferCharacter}
                onClick={handleOnMakeAnOfferCharacterCheckBoxClicked}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col mt-6">
          <div
            className={cn(
              "flex flex-row justify-between rounded-lg bg-[#171717] bg-opacity-[0.07] h-14 py-3 px-4",
              "cursor-pointer"
            )}
            onClick={() => setCollapseEquipmentSetting(!bCollapseEquipmentSetting)}
          >
            <p className="text-[20px] leading-[32px] text-[#171717]/80">Equipment management</p>
            <HalfArrowDownIcon
              className={cn(
                "fill-icon-dark  w-4 transition-all duration-500",
                bCollapseEquipmentSetting ? "rotate-0" : "rotate-180"
              )}
            />
          </div>
          <div
            className={cn(
              "flex flex-col transition-all duration-500 overflow-hidden",
              bCollapseEquipmentSetting ? "h-0" : "h-[154px]"
            )}
          >
            <div className="flex flex-row mx-4 mb-4 mt-4 justify-between">
              <label className="text-[#171717]/80 text-[16px] leading-[22px]">
                Upgrade equipment
              </label>
              <CheckBox
                checked={bUpgradeEquipment}
                onClick={handleOnUpgradeEquipmentCheckBoxClicked}
              />
            </div>
            <div className="flex flex-row mx-4 mb-4 justify-between">
              <label className="text-[#171717]/80 text-[16px] leading-[22px]">
                List equipment on market
              </label>
              <CheckBox
                checked={bListEquipmentOnMarket}
                onClick={handleOnListEquipmentOnMarketCheckBoxClicked}
              />
            </div>
            <div className="flex flex-row mx-4 mb-4 justify-between">
              <label className="text-[#171717]/80 text-[16px] leading-[22px]">
                Purchase equipment
              </label>
              <CheckBox
                checked={bPurchaseEquipment}
                onClick={handleOnPurchaseEquipmentCheckBoxClicked}
              />
            </div>
            <div className="flex flex-row mx-4 justify-between">
              <label className="text-[#171717]/80 text-[16px] leading-[22px]">Make an offer</label>
              <CheckBox
                checked={bMakeAnOfferEquipment}
                onClick={handleOnMakeAnOfferEquipmentCheckBoxClicked}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col mt-6">
          <div
            className={cn(
              "flex flex-row justify-between rounded-lg bg-[#171717] bg-opacity-[0.07] h-14 py-3 px-4",
              "cursor-pointer"
            )}
            onClick={() => setCollapseReadToEarnSetting(!bCollapseReadToEarnSetting)}
          >
            <p className="text-[20px] leading-[32px] text-[#171717]/80">Enjoy And Earn</p>
            <HalfArrowDownIcon
              className={cn(
                "fill-icon-dark w-4 transition-all duration-500",
                bCollapseReadToEarnSetting ? "rotate-0" : "rotate-180"
              )}
            />
          </div>
          <div
            className={cn(
              "flex flex-col transition-all duration-500 overflow-hidden",
              bCollapseReadToEarnSetting ? "h-0" : "h-[50px]"
            )}
          >
            <div className="flex flex-row mx-4 mb-4 mt-4 justify-between">
              <label className="text-[#171717]/80 text-[16px] leading-[22px]">
                Allow Enjoy And Earn
              </label>
              <CheckBox
                checked={bAllowReadToEarn}
                onClick={handleOnAllowReadToEarnCheckBoxClicked}
              />
            </div>
          </div>
        </div>
      </div>
      <div className="w-modal mt-8">
        <Button className="btn btn-lg btn-primary w-full" onClick={handleClickButtonConfirm}>
          Save change
        </Button>
      </div>
    </Modal>
  );
}
