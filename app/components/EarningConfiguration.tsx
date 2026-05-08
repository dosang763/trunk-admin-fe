import React, { useCallback, useEffect } from "react";
import methods from "validator";
import {
  earningAsyncActions,
  TStaminaEffect,
  TXVariable,
  earningActions,
} from "../features/configuration/earningSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import SwitchButton from "./bases/SwitchButton";
import PlusIcon2 from "./icons/PlusIcon2";
import { SRT, SGT } from "../constants/constant";
import EarningStaminaEffectItem from "./EarningStaminaEffectItem";
import { deFormatCommaNumber, formatCommaNumber } from "../utils/number";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
const REGEX = /^(\d{0,4})(\.\d{0,2})?$/;

const EarningConfiguration = () => {
  const dispatch = useAppDispatch();
  const earningState = useAppSelector((state) => state.earning);

  const handleClickSwitchButton = useCallback(() => {
    dispatch(earningActions.setToken(earningState.token === "0" ? "1" : "0"));
  }, [dispatch, earningState.token]);

  //MinimumX Action

  const handleOnChangeMinimumX = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = deFormatCommaNumber(event.target.value);
      if (value.match(REGEX)) {
        dispatch(earningActions.setMinimumX(value as unknown as number));
      }
    },
    [dispatch],
  );

  const handleOnBlurMinimumX = useCallback(
    (event: React.FocusEvent<HTMLInputElement>) => {
      const originValue = "0.01";
      const max = earningState.earningConfig[earningState.token].xVariable.maximumX;
      const value = methods.isEmpty(event.target.value)
        ? ""
        : parseFloat(deFormatCommaNumber(event.target.value));
      if (!value) {
        dispatch(earningActions.setMinimumX(originValue as unknown as number));
        return;
      }
      if (value > max) {
        dispatch(earningActions.setMaximumX(value));
      }
      dispatch(earningActions.setMinimumX(value));
    },

    [dispatch, earningState.earningConfig, earningState.token],
  );

  //MaximumX Action

  const handleOnChangeMaximumX = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = deFormatCommaNumber(event.target.value);
      if (value.match(REGEX)) {
        dispatch(earningActions.setMaximumX(value as unknown as number));
      }
    },
    [dispatch],
  );

  const handleOnBlurMaximumX = useCallback(
    (event: React.FocusEvent<HTMLInputElement>) => {
      const currentMinimumValue = earningState.earningConfig[earningState.token].xVariable.minimumX;
      const value = methods.isEmpty(event.target.value)
        ? ""
        : parseFloat(deFormatCommaNumber(event.target.value));
      if (!value) {
        dispatch(earningActions.setMaximumX(currentMinimumValue as number));
        return;
      }
      if (value < currentMinimumValue) {
        dispatch(earningActions.setMaximumX(currentMinimumValue as number));
      }
    },
    [dispatch, earningState.earningConfig, earningState.token],
  );

  const handleOnUpdateBtnClicked = useCallback(() => {
    dispatch(
      earningAsyncActions.updateEarning({
        earningConfigs: [
          {
            tokenType: "0",
            xVariable: {
              minimumX: Number(earningState.earningConfig["0"].xVariable.minimumX),
              maximumX: Number(earningState.earningConfig["0"].xVariable.maximumX),
            },
            staminaEffects: earningState.earningConfig["0"].staminaEffects.map((item) => ({
              from: Number(item.from),
              yValue: Number(item.yValue),
            })),
          },
          {
            tokenType: "1",
            xVariable: {
              minimumX: Number(earningState.earningConfig["1"].xVariable.minimumX),
              maximumX: Number(earningState.earningConfig["1"].xVariable.maximumX),
            },
            staminaEffects: earningState.earningConfig["1"].staminaEffects.map((item) => ({
              from: Number(item.from),
              yValue: Number(item.yValue),
            })),
          },
        ],
      }),
    );
  }, [dispatch, earningState.earningConfig]);

  const handleOnAddStaminaBtnClicked = useCallback(() => {
    const { token, earningConfig } = earningState;

    const staminaEffectLength = earningConfig[token].staminaEffects.length;
    const lastStaminaEffect = earningConfig[token].staminaEffects[staminaEffectLength - 1];

    const newStaminaEffect = {
      from: 0,
      yValue: lastStaminaEffect.yValue,
      tokenType: token,
      index: staminaEffectLength,
    };

    dispatch(earningActions.addStaminaRange(newStaminaEffect));
  }, [dispatch, earningState]);

  const renderEarningAction = useCallback(() => {
    return (
      <div className="border-b border-[#171717]/10">
        <div className="flex flex-row justify-between mb-5">
          <div className="flex flex-row items-center">
            <p className="text-[20px] leading-[36px] font-bold text-[#171717]/90 mr-4">Earning</p>
            <SwitchButton
              checked={earningState.token === "1"}
              onClick={handleClickSwitchButton}
              textInactive={SRT.symbol}
              textActive={SGT.symbol}
              className="w-[100px] h-[28px] font-bold"
              backgroundColorActive="bg-black/20"
            />
          </div>
          <Button
            className="btn btn-primary btn-sm text-[14px] leading-[20px] font-bold"
            onClick={handleOnUpdateBtnClicked}
          >
            Update
          </Button>
        </div>
        <p className="text-[16px] leading-[22px] text-[#171717]/90 my-6">
          User Earning (per episode) = Memory * X * Y
        </p>
      </div>
    );
  }, [earningState.token, handleClickSwitchButton, handleOnUpdateBtnClicked]);

  const renderConfigureXVariable = useCallback(() => {
    const x: TXVariable = earningState.earningConfig[earningState.token].xVariable;

    return (
      <div className="mt-6">
        <p className="text-[16px] leading-[22px] text-[#171717]/90 font-semibold">
          Configure X variable
        </p>
        <div className="group flex flex-row justify-between items-center border-b border-[#171717]/10 py-4">
          <label className="text-[14px] leading-[20px] text-[#171717]/90">
            X is a random number between
          </label>
          <div>
            <Input
              className="input-md input-border w-28 h-10 text-center font-semibold rounded-md"
              value={formatCommaNumber(x.minimumX || "") || ""}
              onChange={handleOnChangeMinimumX}
              onBlur={handleOnBlurMinimumX}
            />
            <label className="text-[14px] leading-[20px] text-[#171717]/90 mx-2">and</label>
            <Input
              className="input-md input-border w-28 h-10 text-center font-semibold rounded-md"
              value={formatCommaNumber(x.maximumX || "") || ""}
              onChange={handleOnChangeMaximumX}
              onBlur={handleOnBlurMaximumX}
            />
          </div>
        </div>
      </div>
    );
  }, [
    earningState.earningConfig,
    earningState.token,
    handleOnBlurMaximumX,
    handleOnBlurMinimumX,
    handleOnChangeMaximumX,
    handleOnChangeMinimumX,
  ]);

  const renderAddStaminaAction = useCallback(() => {
    return (
      <div className="flex flex-row justify-between">
        <p className="text-[16px] leading-[22px] text-[#171717]/90 font-semibold">
          Configure Y variable (Stamina Effects)
        </p>
        <Button
          className="text-[#0F69E1] text-[14px] leading-[20px] font-semibold flex flex-row items-center pr-0"
          onClick={handleOnAddStaminaBtnClicked}
        >
          <PlusIcon2 className="w-3 h-3 mr-1" /> Add stamina range
        </Button>
      </div>
    );
  }, [handleOnAddStaminaBtnClicked]);

  const renderEarningConfigurations = useCallback(() => {
    const staminaEffects: TStaminaEffect[] =
      earningState.earningConfig[earningState.token].staminaEffects;
    return (
      <div className="mt-6">
        {renderAddStaminaAction()}
        {staminaEffects.map((staminaEffect, index) => (
          <EarningStaminaEffectItem
            key={index}
            staminaEffect={staminaEffect}
            lengthStaminaEffect={staminaEffects.length}
          />
        ))}
      </div>
    );
  }, [earningState.earningConfig, earningState.token, renderAddStaminaAction]);

  useEffect(() => {
    dispatch(earningAsyncActions.fetchEarning());
  }, [dispatch]);

  useEffect(() => {
    if (earningState.bUpdating === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Changes saved",
          description: "All your changes have been saved",
          type: "success",
        }),
      );
    } else if (earningState.bUpdating === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Update unsuccessfully",
          description: "Invalid stamina range",
          type: "danger",
        }),
      );
    }
    dispatch(earningActions.resetUpdating());
  }, [earningState.bUpdating, dispatch]);

  return (
    <div className="px-8 py-6 bg-[#FFFFFF] bg-opacity-[0.03] rounded-[10px] border border-[#171717]/10">
      {renderEarningAction()}
      {renderConfigureXVariable()}
      {renderEarningConfigurations()}
    </div>
  );
};

export default EarningConfiguration;
