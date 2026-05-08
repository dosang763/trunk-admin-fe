import React, { useCallback, useEffect } from "react";
import ConfigurationSection from "./commons/ConfigurationSection";
import { Input } from "./bases/Input";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import {
  withdrawConfigurationActions,
  TWithdrawConfig,
  withdrawConfigurationAsyncActions,
} from "../features/configuration/withdrawConfigurationSlice";

const WithdrawDelaySection = () => {
  const dispatch = useAppDispatch();
  const { withdrawConfig, originWithdrawConfig } = useAppSelector(
    (state) => state.withdrawConfiguration,
  );

  const getValidateValue = useCallback((value: string) => {
    if (Number(value) < 1 || isNaN(Number(value))) {
      return "";
    } else if (Number(value) > 100) {
      return value.slice(0, -1);
    } else return value;
  }, []);

  const handleChangeWithdrawConfig = useCallback(
    (keyToChange: keyof TWithdrawConfig, value: string) => {
      dispatch(
        withdrawConfigurationActions.setWithdrawConfig({
          ...withdrawConfig,
          [keyToChange]: getValidateValue(value),
        }),
      );
    },
    [dispatch, withdrawConfig, getValidateValue],
  );

  const handleBlurWithdrawConfig = useCallback(
    (keyToChange: keyof TWithdrawConfig, value: string) => {
      dispatch(
        withdrawConfigurationActions.setWithdrawConfig({
          ...withdrawConfig,
          [keyToChange]: value || originWithdrawConfig[keyToChange],
        }),
      );
    },
    [dispatch, withdrawConfig, originWithdrawConfig],
  );

  const handleUpdateWithdrawConfig = useCallback(() => {
    dispatch(
      withdrawConfigurationAsyncActions.updateWithdrawConfig({
        firstRate: Number(withdrawConfig.firstRate),
        secondRate: Number(withdrawConfig.secondRate),
        thirdRate: Number(withdrawConfig.thirdRate),
      }),
    );
  }, [dispatch, withdrawConfig]);

  useEffect(() => {
    dispatch(withdrawConfigurationAsyncActions.fetchWithdrawConfig());
  }, [dispatch]);

  return (
    <ConfigurationSection
      title="Withdraw Delay Time"
      isButtonUpdate={true}
      onUpdateBtnClickedHandler={handleUpdateWithdrawConfig}
    >
      <div className="rounded-lg border border-[#171717]/10 overflow-hidden text-[14px]">
        <div className="flex flex-col">
          <div className="flex">
            <div className="text-[#171717]/90 w-1/4 flex items-center p-4 border border-[#171717]/10 font-semibold">
              With Delay time from 0 to 10 days
            </div>
            <div className="flex items-center w-3/4 p-4 border border-[#171717]/10">
              <div className="text-[#171717]/90">then users can withdraw</div>
              <Input
                className="input-border input-sm w-20 text-center ml-4 mr-2"
                value={withdrawConfig.firstRate}
                onChange={(e) => handleChangeWithdrawConfig("firstRate", e.target.value)}
                onBlur={(e) => handleBlurWithdrawConfig("firstRate", e.target.value)}
                onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
                maxLength={3}
              />
              <div className="text-[#171717]/90">%</div>
            </div>
          </div>
          <div className="flex">
            <div className="text-[#171717]/90 w-1/4 flex items-center p-4 border border-[#171717]/10 font-semibold">
              With Delay time from 10 to 20 days
            </div>
            <div className="flex items-center w-3/4 p-4 border border-[#171717]/10">
              <div className="text-[#171717]/90">then users can withdraw</div>
              <Input
                className="input-border input-sm w-20 text-center ml-4 mr-2"
                value={withdrawConfig.secondRate}
                onChange={(e) => handleChangeWithdrawConfig("secondRate", e.target.value)}
                onBlur={(e) => handleBlurWithdrawConfig("secondRate", e.target.value)}
                onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
                maxLength={3}
              />
              <div className="text-[#171717]/90">%</div>
            </div>
          </div>
          <div className="flex">
            <div className="text-[#171717]/90 w-1/4 flex items-center p-4 border border-[#171717]/10 font-semibold">
              With Delay time from 20 to 30 days
            </div>
            <div className="flex items-center w-3/4 p-4 border border-[#171717]/10">
              <div className="text-[#171717]/90">then users can withdraw</div>
              <Input
                className="input-border input-sm w-20 text-center ml-4 mr-2"
                value={withdrawConfig.thirdRate}
                onChange={(e) => handleChangeWithdrawConfig("thirdRate", e.target.value)}
                onBlur={(e) => handleBlurWithdrawConfig("thirdRate", e.target.value)}
                onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
                maxLength={3}
              />
              <div className="text-[#171717]/90">%</div>
            </div>
          </div>
          <div className="flex">
            <div className="text-[#171717]/90 w-1/4 flex items-center p-4 border border-[#171717]/10 font-semibold">
              With Delay time from 30 days and above
            </div>
            <div className="flex items-center w-3/4 p-4 border border-[#171717]/10">
              <div className="text-[#171717]/90">then users can withdraw full</div>
            </div>
          </div>
        </div>
      </div>
    </ConfigurationSection>
  );
};

export default WithdrawDelaySection;
