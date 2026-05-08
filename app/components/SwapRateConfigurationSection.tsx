import moment from "moment";
import { useCallback, useEffect, useState } from "react";
import { EXCHANGE_RATE, INIT_POOL, SWAP_FEE } from "../constants/constant";
import { swapConfigActions, swapConfigAsyncActions } from "../features/configuration/swapSlice";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { formatIntBalance } from "../utils/format";
import { deFormatCommaNumber, formatCommaNumber } from "../utils/number";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";

const SwapRateConfigurationSection = () => {
  const dispatch = useAppDispatch();

  const [errorSwap] = useState<boolean>(false);
  const [errorExchangeRate] = useState<boolean>(false);

  const {
    swapRate,
    exchangeRate,
    bUpdating,
    nextApplyingDate,
    minDate,
    listSchedule,
    exchangeRateNextSetting,
    swapRateNextSetting,
    initialPool,
    bDeleting,
    currentPool,
    valueOfInjection,
    minutesLaunched,
    totalNumberForSwapFunction,
    valueOfInjected,
  } = useAppSelector((state) => state.swapConfig);
  // const { initialValue, currentValue } = useAppSelector((state) => state.poolConfig);

  const validateInput = useCallback((value: string, end = 4) => {
    if (!value || isNaN(Number(value))) {
      return formatCommaNumber(value.slice(0, -1));
    } else if (!value.match(/^(\d{0,4})(\.\d{0,2})?$/)) {
      return Number(value) % 1 != 0
        ? +formatCommaNumber(Number(value).toFixed(4))
        : formatCommaNumber(value.slice(0, end));
    } else return formatCommaNumber(value);
  }, []);

  const validateInputPercent = useCallback((value: string) => {
    if (!value || isNaN(Number(value))) {
      return formatCommaNumber(value.slice(0, -1));
    } else if (
      +value < 0 ||
      +value >= 100 ||
      value.length > 4 ||
      (Number(value) % 1 != 0 && Number(value.split(".")[1]) / 10 > 1)
    ) {
      return value.slice(0, -1);
    } else {
      return Number(value) % 1 != 0
        ? formatCommaNumber(Number(value).toFixed(1))
        : formatCommaNumber(value.slice(0, 3));
    }
  }, []);

  const calculateMaximumThreshold = useCallback(() => {
    return (+totalNumberForSwapFunction - +valueOfInjected) / (60 * 24 * 365 * 5 - minutesLaunched);
  }, [totalNumberForSwapFunction, valueOfInjected, minutesLaunched]);

  const handleBlurInput = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>, key: string) => {
      const { value } = event.target;
      const valueConvert = deFormatCommaNumber(value);
      const maximum = calculateMaximumThreshold().toFixed(4);
      switch (key) {
        case SWAP_FEE:
          dispatch(
            swapConfigActions.setSwapRateNextSetting(
              valueConvert && +valueConvert > 0 ? validateInputPercent(valueConvert) : swapRate
            )
          );
          break;

        case EXCHANGE_RATE:
          dispatch(
            swapConfigActions.setExchangeRateNextSetting(
              valueConvert && +valueConvert > 0 ? validateInputPercent(valueConvert) : exchangeRate
            )
          );
          break;

        case INIT_POOL:
          dispatch(
            swapConfigActions.setInitialPoolNextSetting(
              +valueConvert < 0
                ? formatIntBalance(valueOfInjection)
                : +deFormatCommaNumber(validateInput(valueConvert, 10)) > +maximum
                ? maximum
                : validateInput(valueConvert, 10)
            )
          );
          break;
      }
    },
    [
      swapRate,
      exchangeRate,
      dispatch,
      validateInput,
      validateInputPercent,
      calculateMaximumThreshold,
      valueOfInjection,
    ]
  );

  const handleChangeInputRate = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>, key: string) => {
      const { value } = event.target;
      const valueConvert = deFormatCommaNumber(value);

      switch (key) {
        case SWAP_FEE:
          dispatch(swapConfigActions.setSwapRateNextSetting(validateInputPercent(valueConvert)));
          break;

        case EXCHANGE_RATE:
          dispatch(
            swapConfigActions.setExchangeRateNextSetting(validateInputPercent(valueConvert))
          );
          break;

        case INIT_POOL:
          dispatch(swapConfigActions.setInitialPoolNextSetting(validateInput(valueConvert, 10)));
          break;
      }
    },
    [dispatch, validateInput, validateInputPercent]
  );

  const handleBlurDate = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const currentTime = moment().format("YYYY-MM-DDTHH:mm");
      if (moment(e.target.value).valueOf() < moment().valueOf()) {
        dispatch(swapConfigActions.setNextApplyingDate(currentTime));
        dispatch(swapConfigActions.setMinDate(currentTime));
        return;
      }

      if (isNaN(moment(e.target.value).valueOf())) {
        dispatch(swapConfigActions.setNextApplyingDate(currentTime));
        dispatch(swapConfigActions.setMinDate(currentTime));
        return;
      }

      dispatch(swapConfigActions.setNextApplyingDate(e.target.value));
    },
    [dispatch]
  );

  const handleGetData = useCallback(async () => {
    // dispatch(swapConfigAsyncActions.fetchSwapConfig());
    await dispatch(swapConfigAsyncActions.fetchSwapConfigPool());
    await dispatch(swapConfigAsyncActions.fetchScheduleUpdate());
    // await dispatch(configPoolAsyncActions.fetchSwapPoolLog());
  }, [dispatch]);

  const handleDeleteSchedule = useCallback(
    async (id: number) => {
      await dispatch(swapConfigAsyncActions.deleteScheduleSwap({ id }));
      await handleGetData();
    },
    [dispatch, handleGetData]
  );

  const handleClickBtnNextSetting = useCallback(async () => {
    if (listSchedule) {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Are you sure you want to delete this record?",
          confirmText: "Delete",
          onActionHandler: () => handleDeleteSchedule(listSchedule.id),
          customClassnameContent: "font-bold text-[#171717]",
        })
      );
      return;
    }
    if (+swapRateNextSetting >= 100 || +exchangeRateNextSetting >= 100) {
      return;
    }
    const currentTime = moment().format("YYYY-MM-DDTHH:mm");
    const time =
      new Date(nextApplyingDate).getTime() < new Date().getTime() ? currentTime : nextApplyingDate;
    const timeConvert = moment.utc(moment(time).utc()).format("YYYY-MM-DD HH:mm:ss");
    const body = {
      swapRate: +swapRateNextSetting,
      exchangeRate: +exchangeRateNextSetting,
      valueOfInjection: +deFormatCommaNumber(initialPool),
      utcTime: timeConvert,
    };
    await dispatch(swapConfigAsyncActions.addScheduleSwap(body));
    await handleGetData();
  }, [
    dispatch,
    exchangeRateNextSetting,
    swapRateNextSetting,
    initialPool,
    nextApplyingDate,
    listSchedule,
    handleDeleteSchedule,
    handleGetData,
  ]);

  const handleChangeDate = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      dispatch(swapConfigActions.setNextApplyingDate(e.target.value));
    },
    [dispatch]
  );

  useEffect(() => {
    handleGetData();
  }, []);

  useEffect(() => {
    if (bUpdating === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Add successfully",
          description: "The record has been added.",
          type: "success",
        })
      );
    } else if (bUpdating === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Add unsuccessfully",
          description: "Invalid config",
          type: "danger",
        })
      );
    }
    dispatch(swapConfigActions.resetUpdating());
  }, [bUpdating, dispatch]);

  useEffect(() => {
    if (bDeleting === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Deleted successfully",
          description: "The record has been deleted.",
          type: "success",
        })
      );
    } else if (bDeleting === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete unsuccessfully",
          description: "Invalid config",
          type: "danger",
        })
      );
    }
    dispatch(swapConfigActions.resetDeleting());
  }, [bDeleting, dispatch]);
  return (
    <div className="flex gap-[30px]">
      <div className="px-8 py-6 bg-[#FFFFFF] bg-opacity-[0.03] rounded-[10px] border border-[#171717]/10 flex-1">
        <div className="flex flex-col gap-[24px]">
          <p className="text-[20px] leading-[36px] font-bold text-[#171717]/90">Current setting</p>
          <div className="flex flex-col gap-[12px]">
            <div className="flex w-full justify-between">
              <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                Swap fee rate
              </div>
              <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                {formatCommaNumber(deFormatCommaNumber(swapRate))} %
              </div>
            </div>
            <div className="flex w-full justify-between">
              <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                Exchange rate
              </div>
              <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                {formatCommaNumber(deFormatCommaNumber(exchangeRate))} %
              </div>
            </div>
            <div className="flex w-full justify-between">
              <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                FLKZ Injection for each pool
              </div>
              <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                {formatIntBalance(valueOfInjection)} FLKZ
              </div>
            </div>
            <div className="flex w-full justify-between">
              <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                Current pool
              </div>
              <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                {formatIntBalance(currentPool)} FLKZ
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="px-8 py-6 bg-[#FFFFFF] bg-opacity-[0.03] rounded-[10px] border border-[#171717]/10 flex-1">
        <div className="flex flex-col gap-[24px]">
          <p className="text-[20px] leading-[36px] font-bold text-[#171717]/90">Next setting</p>
          <div className="flex flex-col gap-[12px]">
            <div className="flex w-full justify-between">
              <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                Swap fee rate
              </div>
              <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                <div className="flex items-center gap-[5px]">
                  {listSchedule ? (
                    <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                      {formatCommaNumber(deFormatCommaNumber(swapRateNextSetting))} %
                    </div>
                  ) : (
                    <div className="flex items-center gap-[5px]">
                      <Input
                        onChange={(e) => handleChangeInputRate(e, SWAP_FEE)}
                        onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
                        onBlur={(e) => handleBlurInput(e, SWAP_FEE)}
                        value={formatCommaNumber(deFormatCommaNumber(swapRateNextSetting))}
                        className={`input-md text-right input-border w-[225px] mr-[25px] h-10 text-center font-semibold rounded-md ${
                          errorSwap ? "!border-[#D72E33]" : ""
                        }`}
                        data-maximum="100"
                      />
                      <div className="text-[#171717]/90 text-[14px] leading-[20px] text-right">
                        %
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="flex w-full justify-between">
              <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                Exchange rate
              </div>
              <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                <div className="flex items-center gap-[5px]">
                  {listSchedule ? (
                    <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                      {formatCommaNumber(deFormatCommaNumber(exchangeRateNextSetting))} %
                    </div>
                  ) : (
                    <div className="flex items-center gap-[5px]">
                      <Input
                        onChange={(e) => handleChangeInputRate(e, EXCHANGE_RATE)}
                        onBlur={(e) => handleBlurInput(e, EXCHANGE_RATE)}
                        onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
                        value={formatCommaNumber(deFormatCommaNumber(exchangeRateNextSetting))}
                        className={`input-md text-right input-border w-[225px] mr-[25px] h-10 text-center font-semibold rounded-md ${
                          errorExchangeRate ? "!border-[#D72E33]" : ""
                        }`}
                      />
                      <div className="text-[#171717]/90 text-[14px] leading-[20px] text-right">
                        %
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="flex w-full justify-between">
              <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                FLKZ Injection for each pool
              </div>
              <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                <div className="flex items-center gap-[5px]">
                  {listSchedule ? (
                    <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                      {formatIntBalance(initialPool)} FLKZ
                    </div>
                  ) : (
                    <div className="flex items-center gap-[5px]">
                      <Input
                        onChange={(e) => handleChangeInputRate(e, INIT_POOL)}
                        onBlur={(e) => handleBlurInput(e, INIT_POOL)}
                        onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
                        value={formatCommaNumber(deFormatCommaNumber(initialPool))}
                        className="input-md text-right input-border w-[225px] mr-[10px] h-10 text-center font-semibold rounded-md"
                      />
                      <div className="text-[#171717]/90 text-[14px] leading-[20px] text-right">
                        FLKZ
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="text-[14px] leading-[20px] text-[#171717]/50 font-normal">
              *FLKZ Injection can not exceed {calculateMaximumThreshold().toFixed(4)}
            </div>
            <div className="flex w-full justify-between">
              <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                Next applying date
              </div>
              <div className="flex items-center gap-[5px]">
                <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                  {listSchedule ? (
                    <div className="text-[14px] leading-[20px] text-[#171717]/90 self-center">
                      {moment(listSchedule.time).format("YYYY/MM/DD HH:mm")}
                    </div>
                  ) : (
                    <div className="flex items-center gap-[5px]">
                      <Input
                        type="datetime-local"
                        className="input-sm input-border w-[225px] mr-[35px] cursor-pointer rounded-md input-date"
                        value={nextApplyingDate}
                        onChange={handleChangeDate}
                        onBlur={handleBlurDate}
                        min={minDate}
                        // max={fromDatePicker.maxDate}
                      />
                      <div className="text-[#171717]/90 text-[14px] leading-[20px] text-right"></div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="flex justify-end mt-[22px]">
              <Button
                className="btn btn-primary btn-sm text-[14px] leading-[20px] font-bold"
                onClick={handleClickBtnNextSetting}
              >
                {listSchedule ? "Delete" : "Save"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SwapRateConfigurationSection;
