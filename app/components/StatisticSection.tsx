import React, { useEffect, useCallback, useMemo } from "react";
import { Input } from "./bases/Input";
import Statistic from "./StatisticDetail";
import { useAppSelector, useAppDispatch } from "../hooks/common";
import { getStatistic, userActions, IStatisticFilterParams } from "../features/user/userSlice";
import moment from "moment";
import { formatIntBalance } from "../utils/format";

type TDatePicker = {
  minValue: number;
  minDate: string;
  maxValue: number;
  maxDate: string;
};

function StasticSection() {
  const dispatch = useAppDispatch();
  const { userStatistic, statisticFilter } = useAppSelector((state) => state.user);
  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: moment(statisticFilter.to).valueOf(),
      maxDate: moment(statisticFilter.to).format("YYYY-MM-DD"),
    };
  }, [statisticFilter]);

  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(statisticFilter.from).valueOf(),
      minDate: moment(statisticFilter.from).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [statisticFilter]);

  const handleChangeDate = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>, key: keyof IStatisticFilterParams) => {
      dispatch(
        userActions.setStatisticFilter({
          ...statisticFilter,
          [key]: e.target.value,
        }),
      );
    },
    [dispatch, statisticFilter],
  );

  const handleBlurDate = useCallback(
    (
      e: React.ChangeEvent<HTMLInputElement>,
      key: keyof IStatisticFilterParams,
      picker: TDatePicker,
    ) => {
      if (moment(e.target.value).valueOf() > picker.maxValue) {
        dispatch(
          userActions.setStatisticFilter({
            ...statisticFilter,
            [key]: picker.maxDate,
          }),
        );
        return;
      }

      if (moment(e.target.value).valueOf() < picker.minValue) {
        dispatch(
          userActions.setStatisticFilter({
            ...statisticFilter,
            [key]: picker.minDate,
          }),
        );
        return;
      }

      if (isNaN(moment(e.target.value).valueOf())) {
        dispatch(
          userActions.setStatisticFilter({
            ...statisticFilter,
            [key]: moment().format("YYYY-MM-DD"),
          }),
        );
        return;
      }

      dispatch(
        userActions.setStatisticFilter({
          ...statisticFilter,
          [key]: e.target.value,
        }),
      );
    },
    [dispatch, statisticFilter],
  );

  useEffect(() => {
    dispatch(getStatistic(statisticFilter));
  }, [dispatch, statisticFilter]);

  return (
    <div className="grid grid-rows-[80px_1fr] py-6 items-stretch w-full">
      <div className="flex justify-between mb-5 gap-6">
        <div className="flex flex-col">
          <p className="text-[#171717] font-bold text-2xl">Statistics</p>
          <div className="flex gap-6 whitespace-nowrap">
            <p className="text-black/50 text-sm">
              Number of active users:{" "}
              <span className="text-[#171717] font-bold">{userStatistic?.activeUser || 0}</span>
            </p>
            <p className="text-black/50 text-sm">
              Total marketplace fee:{" "}
              <span className="text-[#171717] font-bold">
                {formatIntBalance(userStatistic?.marketFee?.GT || 0)}
              </span>
            </p>
          </div>
        </div>
        <div className="flex gap-x-5 text-right">
          <div className="relative flex items-center gap-x-2">
            <div>From</div>
            <Input
              type="date"
              className="input-sm input-border cursor-pointer input-date"
              value={statisticFilter.from}
              onChange={(e) => handleChangeDate(e, "from")}
              onBlur={(e) => handleBlurDate(e, "from", fromDatePicker)}
              min={fromDatePicker.minDate}
              max={fromDatePicker.maxDate}
            />
          </div>
          <div className="relative flex items-center gap-x-2">
            <div>To</div>
            <Input
              type="date"
              className="input-sm input-border cursor-pointer input-date"
              value={statisticFilter.to}
              onChange={(e) => handleChangeDate(e, "to")}
              onBlur={(e) => handleBlurDate(e, "to", toDatePicker)}
              min={toDatePicker.minDate}
              max={toDatePicker.maxDate}
            />
          </div>
        </div>
      </div>
      <div className="flex gap-6 justify-between ">
        <Statistic
          RTData={userStatistic?.statistic?.RTEarning}
          GTData={userStatistic?.statistic?.GTEarning}
        />
        <Statistic
          RTData={userStatistic?.statistic?.RTSpending}
          GTData={userStatistic?.statistic?.GTSpending}
          type="Spending"
        />
      </div>
    </div>
  );
}

export default StasticSection;
