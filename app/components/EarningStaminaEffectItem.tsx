import React, { useCallback, useState } from "react";
import { earningActions, TStaminaEffect } from "../features/configuration/earningSlice";
import { modalSliceActions } from "../features/modal/modal";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { deFormatCommaNumber, formatCommaNumber } from "../utils/number";
import { isEmpty } from "../utils/validate";
import { Input } from "./bases/Input";
import DeleteIcon from "./icons/DeleteIcon";

const REGEX = /^(\d{0,1})(\.\d{0,2})?$/;
interface Props {
  staminaEffect: TStaminaEffect;
  lengthStaminaEffect: number;
}

function EarningStaminaEffectItem({ ...props }: Props) {
  const { lengthStaminaEffect, staminaEffect } = props;
  const dispatch = useAppDispatch();
  const earningState = useAppSelector((state) => state.earning);

  const [yValueBeforeChange, setYValueBeforeChange] = useState<number>();

  const getToValue = useCallback((): number => {
    const { index } = staminaEffect;
    if (typeof index === "undefined") return 0;
    const pre = earningState.earningConfig[earningState.token].staminaEffects[index - 1];
    return pre ? pre.from || 0 : 100;
  }, [earningState.earningConfig, earningState.token, staminaEffect]);

  const getFromValue = useCallback((): number => {
    return staminaEffect.from || 0;
  }, [staminaEffect.from]);

  const handleOnFocusStaminaYValue = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setYValueBeforeChange(Number(event.target.value));
  }, []);

  const handleOnBlurStaminaYValue = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      const target = e.currentTarget;
      const value = isEmpty(target.value) ? "" : parseFloat(deFormatCommaNumber(target.value));
      if (isEmpty(value)) {
        return dispatch(
          earningActions.updateStaminaEffect({
            ...staminaEffect,
            yValue: yValueBeforeChange || "",
          }),
        );
      }
      dispatch(
        earningActions.updateStaminaEffect({
          ...staminaEffect,
          yValue: value,
        }),
      );
    },
    [dispatch, staminaEffect, yValueBeforeChange],
  );

  const handleOnStaminaFromFocus = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setYValueBeforeChange(Number(event.target.value));
  }, []);

  const handleOnDeleteBtnClicked = useCallback(() => {
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/confirm-delete-earning-stamina",
        content: "Are you sure you want to delete this record?",
        propsState: { index: staminaEffect.index },
        customClassnameContent: "font-bold text-[#171717]",
      }),
    );
  }, [dispatch, staminaEffect.index]);

  const handleOnStaminaFromBlur = useCallback(() => {
    let result = staminaEffect.from ? staminaEffect.from.toString() : Number(0).toString();

    const next =
      typeof staminaEffect.index !== "undefined"
        ? earningState.earningConfig[earningState.token].staminaEffects[staminaEffect.index + 1]
        : undefined;

    if (next && next.from) {
      if (Number(result) <= next.from) {
        result = (next.from + 1).toString();
      }
    }

    dispatch(
      earningActions.updateStaminaEffect({
        ...staminaEffect,
        from: Number(result) || undefined,
      }),
    );
  }, [dispatch, earningState.earningConfig, earningState.token, staminaEffect]);

  const handleOnChangeStaminaYValue = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const target = event.target;
      const maximum = parseInt(target.getAttribute("data-maximum") || "");
      if (target.value.match(REGEX)) {
        if (Number(target.value) > maximum) return;
        dispatch(
          earningActions.updateStaminaEffect({
            ...staminaEffect,
            yValue: String(target.value),
          }),
        );
      }
    },
    [dispatch, staminaEffect],
  );

  const handleOnStaminaFromInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      let result = Number(value) > 100 ? value.slice(0, -1) : value;
      const toValue = getToValue();

      if (Number(result) >= toValue) {
        result = toValue > 0 ? (toValue - 1).toString() : Number(0).toString();
      }

      dispatch(
        earningActions.updateStaminaEffect({
          ...staminaEffect,
          from: Number(result) || undefined,
        }),
      );
    },
    [dispatch, getToValue, staminaEffect],
  );

  return (
    <div className="group flex flex-row justify-between items-center border-b border-[#171717]/10 py-4">
      <label className="text-[14px] leading-[20px] text-[#171717]/90">With Stamina from</label>
      <div className="flex flex-row items-center">
        <Input
          className="input-md input-border w-20 h-10 text-center rounded-md font-semibold"
          value={formatCommaNumber(getFromValue())}
          onFocus={handleOnStaminaFromFocus}
          onChange={handleOnStaminaFromInput}
          onBlur={handleOnStaminaFromBlur}
          disabled={
            staminaEffect.index ===
            earningState.earningConfig[earningState.token].staminaEffects.length - 1
          }
        />
        <div className="ml-1">%</div>
        <label className="text-[14px] leading-[20px] text-[#171717]/90 mx-2">to</label>
        <Input
          className="input-md input-border w-20 h-10 text-center rounded-md font-semibold text-[#171717]/50"
          value={`${formatCommaNumber(getToValue())}%`}
          disabled
        />
        <label className="text-[14px] leading-[20px] text-[#171717]/90 mx-2">then Y =</label>
        <Input
          className="input-md input-border w-20 h-10 text-center rounded-md font-semibold"
          value={formatCommaNumber(staminaEffect?.yValue)}
          onFocus={handleOnFocusStaminaYValue}
          data-maximum={1}
          onChange={handleOnChangeStaminaYValue}
          onBlur={handleOnBlurStaminaYValue}
        />

        {lengthStaminaEffect - 1 === staminaEffect.index && staminaEffect.index !== 0 ? (
          <div className="w-5 h5 ml-2" onClick={handleOnDeleteBtnClicked}>
            <DeleteIcon className="[&_path]:fill-[#171717]/30 cursor-pointer" />
          </div>
        ) : (
          <div className="w-5 h5 ml-2"></div>
        )}
      </div>
    </div>
  );
}

export default EarningStaminaEffectItem;
