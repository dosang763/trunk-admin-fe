import { useCallback, useEffect } from "react";
import { Input } from "./bases/Input";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { Button } from "./bases/Button";
import { deFormatCommaNumber, formatCommaNumber } from "../utils/number";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import {
  configPoolActions,
  configPoolAsyncActions,
} from "../features/configuration/configPoolSlice";
import {
  INIT_POOL,
  MINIMUM_VALUE_OF_CURRENT_POOL,
  MINUTES_OF_ROUTINE_INJECTION,
  VALUE_OF_INJECTION,
} from "../constants/constant";
import { formatIntBalance } from "../utils/format";

const ConfigPoolConfigurationSection = () => {
  const dispatch = useAppDispatch();

  const {
    bUpdating,
    minimumValueOfCurrentPool,
    minutesOfRoutineInjection,
    valueOfInjection,
    initialValue,
    currentValue,
    poolUpdating,
  } = useAppSelector((state) => state.poolConfig);

  const validateInput = useCallback((value: string, end = 4) => {
    if (!value || isNaN(Number(value))) {
      return formatCommaNumber(value.slice(0, -1));
    } else if (!value.match(/^(\d{0,4})(\.\d{0,2})?$/)) {
      return Number(value) % 1 != 0
        ? formatCommaNumber(Math.trunc(Number(value) * 100) / 100)
        : formatCommaNumber(value.slice(0, end));
    } else return formatCommaNumber(value);
  }, []);

  const handleChangeInputRate = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>, key: string) => {
      const { value } = event.target;
      const valueAfterValidate = validateInput(deFormatCommaNumber(value));
      switch (key) {
        case VALUE_OF_INJECTION:
          dispatch(
            configPoolActions.setValueOfInjection(validateInput(deFormatCommaNumber(value), 10)),
          );
          break;

        case MINUTES_OF_ROUTINE_INJECTION:
          dispatch(configPoolActions.setMinutesOfRoutineInjection(valueAfterValidate));
          break;

        case MINIMUM_VALUE_OF_CURRENT_POOL:
          dispatch(
            configPoolActions.setMinimumValueOfCurrentPool(
              validateInput(deFormatCommaNumber(value), 10),
            ),
          );
          break;

        case INIT_POOL:
          dispatch(configPoolActions.setInitPool(validateInput(deFormatCommaNumber(value), 10)));
          break;

        default:
          break;
      }
    },
    [dispatch, validateInput],
  );

  const handleOnUpdateBtnClicked = useCallback(() => {
    const body = {
      minimumValueOfCurrentPool: +deFormatCommaNumber(minimumValueOfCurrentPool),
      minutesOfRoutineInjection: +deFormatCommaNumber(minutesOfRoutineInjection),
      valueOfInjection: +deFormatCommaNumber(valueOfInjection),
    };
    const bodyForInitPool = {
      amount: +deFormatCommaNumber(initialValue),
    };
    dispatch(configPoolAsyncActions.updateConfigPool(body));
    dispatch(configPoolAsyncActions.updateInitPool(bodyForInitPool));
  }, [
    dispatch,
    minimumValueOfCurrentPool,
    minutesOfRoutineInjection,
    valueOfInjection,
    initialValue,
  ]);

  useEffect(() => {
    dispatch(configPoolAsyncActions.fetchConfigPool());
    dispatch(configPoolAsyncActions.fetchSwapPoolLog());
  }, [dispatch]);

  useEffect(() => {
    if (bUpdating === "fulfilled" && poolUpdating === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Changes saved",
          description: "All your changes have been saved",
          type: "success",
        }),
      );
    } else if (bUpdating === "rejected" || poolUpdating === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Update unsuccessfully",
          description: "Invalid config",
          type: "danger",
        }),
      );
    }
    dispatch(configPoolActions.resetUpdating());
  }, [bUpdating, poolUpdating, dispatch]);
  return (
    <>
      <div className="px-8 py-6 bg-[#FFFFFF] bg-opacity-[0.03] rounded-[10px] border border-[#171717]/10">
        <div>
          <div className="flex flex-row justify-between mb-1">
            <p className="text-[20px] leading-[36px] font-bold text-[#171717]/90">
              Pool Config Rate
            </p>
            <Button
              className="btn btn-primary btn-sm text-[14px] leading-[20px] font-bold"
              onClick={handleOnUpdateBtnClicked}
            >
              Update
            </Button>
          </div>
          <div className="group flex flex-row justify-between items-center border-b border-[#171717]/10 py-4">
            <label className="text-[14px] leading-[20px] text-[#171717]/90">
              Value Of Injection
            </label>
            <div>
              <Input
                onChange={(e) => handleChangeInputRate(e, VALUE_OF_INJECTION)}
                onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
                value={formatCommaNumber(Number(deFormatCommaNumber(valueOfInjection)))}
                className="input-md input-border w-[100%] h-10 text-center font-semibold rounded-md"
              />
            </div>
          </div>
        </div>
        <div>
          <div className="group flex flex-row justify-between items-center border-b border-[#171717]/10 py-4">
            <label className="text-[14px] leading-[20px] text-[#171717]/90">
              Minutes Of Routine Injection
            </label>
            <div>
              <Input
                onChange={(e) => handleChangeInputRate(e, MINUTES_OF_ROUTINE_INJECTION)}
                onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
                value={formatCommaNumber(Number(deFormatCommaNumber(minutesOfRoutineInjection)))}
                className="input-md input-border w-[100%] h-10 text-center font-semibold rounded-md"
              />
            </div>
          </div>
        </div>
        <div>
          <div className="group flex flex-row justify-between items-center border-b border-[#171717]/10 py-4">
            <label className="text-[14px] leading-[20px] text-[#171717]/90">
              Minimum Value Of Current Pool
            </label>
            <div>
              <Input
                onChange={(e) => handleChangeInputRate(e, MINIMUM_VALUE_OF_CURRENT_POOL)}
                onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
                value={formatCommaNumber(Number(deFormatCommaNumber(minimumValueOfCurrentPool)))}
                className="input-md input-border w-[100%] h-10 text-center font-semibold rounded-md"
              />
            </div>
          </div>
        </div>
        <div>
          <div className="group flex flex-row justify-between items-center border-b border-[#171717]/10 py-4">
            <label className="text-[14px] leading-[20px] text-[#171717]/90">Init Pool</label>
            <div>
              <Input
                onChange={(e) => handleChangeInputRate(e, INIT_POOL)}
                onKeyPress={(e) => !/[0-9.]/.test(e.key) && e.preventDefault()}
                value={formatCommaNumber(Number(deFormatCommaNumber(initialValue)))}
                className="input-md input-border w-[100%] h-10 text-center font-semibold rounded-md"
              />
            </div>
          </div>
        </div>
        <div>
          <div className="group flex flex-row justify-between items-center border-b border-[#171717]/10 py-4">
            <label className="text-[14px] leading-[20px] text-[#171717]/90">Current Pool</label>
            <div>{formatIntBalance(currentValue)}</div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ConfigPoolConfigurationSection;
