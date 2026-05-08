import React, { useCallback, useEffect, useState } from "react";
import ConfigurationSection from "./commons/ConfigurationSection";
import { Input } from "./bases/Input";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import {
  TMarketConfigStats,
  marketFeeActions,
  marketFeeAsyncActions,
} from "../features/configuration/marketFeeSlice";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";

const MarketplaceFeeSection = () => {
  const dispatch = useAppDispatch();
  const { marketConfigStats, originMarketConfigStats } = useAppSelector((state) => state.marketFee);
  const [message, setMessage] = useState<string>("");

  const getValidateValue = useCallback((value: string, key: keyof TMarketConfigStats) => {
    switch (key) {
      case "creatorFee":
      case "marketFee":
        if (!value || isNaN(Number(value))) return value.slice(0, -1);
        else if (!value.match(/^(\d{0,3})(\.\d{0,2})?$/)) {
          return Number(value) % 1 != 0 ? Math.trunc(Number(value) * 100) / 100 : value.slice(0, 3);
        } else return value;
      default:
        return value;
    }
  }, []);

  const handleChangeStats = useCallback(
    (value: number | string, keyToChange: keyof TMarketConfigStats) => {
      dispatch(
        marketFeeActions.setMarketConfigStats({
          ...marketConfigStats,
          [keyToChange]: getValidateValue(String(value), keyToChange),
        }),
      );
    },
    [dispatch, marketConfigStats, getValidateValue],
  );

  const handleBlurStats = useCallback(
    (value: string, keyToChange: keyof TMarketConfigStats) => {
      dispatch(
        marketFeeActions.setMarketConfigStats({
          ...marketConfigStats,
          [keyToChange]:
            (keyToChange === "creatorFee" &&
              parseFloat(value) > 100 - parseFloat(String(marketConfigStats.marketFee))) ||
            (keyToChange === "marketFee" &&
              parseFloat(value) > 100 - parseFloat(String(marketConfigStats.creatorFee)))
              ? originMarketConfigStats[keyToChange] || ""
              : value || originMarketConfigStats[keyToChange],
        }),
      );
    },
    [dispatch, marketConfigStats, originMarketConfigStats],
  );

  const handleUpdateMarketFeeConfig = useCallback(async () => {
    if (message) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Changes failed",
          description: "Total fee should be less than or equal to 100.",
          type: "danger",
        }),
      );
      return;
    }
    await dispatch(
      marketFeeAsyncActions.updateMarketFee({
        creatorFee: parseFloat(String(marketConfigStats.creatorFee)),
        marketFee: parseFloat(String(marketConfigStats.marketFee)),
      }),
    );
  }, [dispatch, marketConfigStats, message]);

  useEffect(() => {
    dispatch(marketFeeAsyncActions.fetchMarketFee());
  }, [dispatch]);

  useEffect(() => {
    if (Number(marketConfigStats.creatorFee) + Number(marketConfigStats.marketFee) > 100)
      setMessage("Total fee should be less than or equal to 100.");
    else setMessage("");
  }, [marketConfigStats]);

  return (
    <ConfigurationSection
      title="Marketplace Fee"
      isButtonUpdate={true}
      onUpdateBtnClickedHandler={handleUpdateMarketFeeConfig}
    >
      <div className="flex flex-col gap-5 rounded-lg border border-[#171717]/10 p-4 overflow-hidden text-[14px]">
        <div className="grid grid-cols-[1fr_6fr] gap-x-[21px]">
          <div className="self-center text-[#171717]/90 font-semibold">Creator fee</div>
          <div className="flex flex-row items-center gap-3">
            <Input
              className="input-border input-sm w-20 text-center"
              value={marketConfigStats.creatorFee}
              onChange={(e) => handleChangeStats(e.target.value, "creatorFee")}
              onBlur={(e) => handleBlurStats(e.target.value, "creatorFee")}
              onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
            />
            <div className="text-[#171717]/90">% of transaction amount</div>
          </div>
        </div>
        <div className="grid grid-cols-[1fr_6fr] gap-x-[21px]">
          <div className="self-center text-[#171717]/90 font-semibold">Platform fee</div>
          <div className="flex flex-row items-center gap-3">
            <Input
              className="input-border input-sm w-20 text-center"
              value={marketConfigStats.marketFee}
              onChange={(e) => handleChangeStats(e.target.value, "marketFee")}
              onBlur={(e) => handleBlurStats(e.target.value, "marketFee")}
              onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
            />
            <div className="text-[#171717]/90">% of transaction amount</div>
          </div>
        </div>
        <div className="grid grid-cols-[1fr_6fr] gap-x-[21px]">
          <div className="self-center text-[#171717]/90 font-semibold">Total fee</div>
          <div className="flex flex-row items-center gap-3">
            <Input
              className="input-border input-sm w-20 text-center typed-disable2"
              value={`${
                Number(marketConfigStats.creatorFee) + Number(marketConfigStats.marketFee)
              }%`}
              disabled
            />
            <div className="text-red-600">{message}</div>
          </div>
        </div>
      </div>
    </ConfigurationSection>
  );
};

export default MarketplaceFeeSection;
