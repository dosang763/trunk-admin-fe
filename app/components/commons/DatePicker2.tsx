import moment from "moment";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DATEPICKER_FROM, DATEPICKER_TO } from "../../constants/constant";
import { TAdminActivityFilters } from "../../features/overallStatistics/overallStatisticSlice";
import { Input } from "../bases/Input";
import cn from "classnames";
import classNames from "classnames";
import { IRefOverallFilters } from "../../features/refOverall/refOverallSlice";

export interface IDate {
  from: string;
  to: string;
}
interface Props {
  from?: string;
  to?: string;
  hasFromTo: boolean;
  hasArrow?: boolean;
  hasTitle?: boolean;
  arrowForDate?: boolean;
  customClass?: string;
  onlyMonth?: boolean;
  noValidateToCurrent?: boolean;
  customClassForInput?: string;
  hadNoValue?: boolean;
  handleChangeDate?: (data: Partial<IDate>, isArrow?: boolean) => void;
  handleBlurDate?: (data: Partial<IDate>, isArrow?: boolean) => void;
  customClassBetweenDate?: string;
  customStringBetweenDateInput?: string;
  hadBothMonthAndDate?: boolean;
  classNameRoot?: string;
}

type TDatePicker = {
  minValue: number;
  minDate: string;
  maxValue: number;
  maxDate: string;
};

const DatePicker = ({
  hasFromTo,
  handleChangeDate,
  handleBlurDate,
  from,
  to,
  hasTitle,
  hasArrow,
  customClass,
  arrowForDate,
  onlyMonth,
  noValidateToCurrent,
  customClassForInput,
  hadNoValue,
  customClassBetweenDate,
  customStringBetweenDateInput,
  hadBothMonthAndDate,
  classNameRoot,
}: Props) => {
  const [fromDate, setFromDate] = useState(
    hadNoValue ? "" : moment().format(onlyMonth ? "YYYY-MM" : "YYYY-MM-DD")
  );
  const [toDate, setToDate] = useState(
    hadNoValue ? "" : moment().format(onlyMonth ? "YYYY-MM" : "YYYY-MM-DD")
  );

  useEffect(() => {
    if (from) {
      setFromDate(from);
    }

    if (to) {
      setToDate(to);
    }
  }, [from, to]);

  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(onlyMonth ? "0000-01" : "0000-01-01").valueOf(),
      minDate: moment(onlyMonth ? "0000-01" : "0000-01-01").format(
        onlyMonth ? "YYYY-MM" : "YYYY-MM-DD"
      ),
      maxValue: moment(
        toDate ? toDate : hadNoValue ? moment().format(onlyMonth ? "YYYY-MM" : "YYYY-MM-DD") : ""
      ).valueOf(),
      maxDate: moment(
        toDate ? toDate : hadNoValue ? moment().format(onlyMonth ? "YYYY-MM" : "YYYY-MM-DD") : ""
      ).format(onlyMonth ? "YYYY-MM" : "YYYY-MM-DD"),
    };
  }, [toDate, onlyMonth, hadNoValue]);

  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(fromDate ? fromDate : 0).valueOf(),
      minDate: moment(fromDate ? fromDate : 0).format(onlyMonth ? "YYYY-MM" : "YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format(onlyMonth ? "YYYY-MM" : "YYYY-MM-DD"),
    };
  }, [fromDate, onlyMonth]);

  const handleSetStateDate = useCallback((value: string, key: string) => {
    key === DATEPICKER_FROM ? setFromDate(value) : setToDate(value);
  }, []);

  const handleChangeInputDate = useCallback(
    (
      e: React.ChangeEvent<HTMLInputElement>,
      key: keyof TAdminActivityFilters | keyof IRefOverallFilters
    ) => {
      const { value } = e.target;
      if (
        (key === DATEPICKER_FROM &&
          (!toDate || moment(value).valueOf() > moment(toDate).valueOf())) ||
        (key === DATEPICKER_TO && moment(value).valueOf() < moment(fromDate).valueOf())
      ) {
        setFromDate(value);
        setToDate(value);
      } else {
        handleSetStateDate(value, key);
      }
      handleChangeDate?.({ [key]: value });
    },
    [handleChangeDate, handleSetStateDate, toDate, fromDate]
  );

  const handleBlurInputDate = useCallback(
    (
      e: React.ChangeEvent<HTMLInputElement>,
      key: keyof TAdminActivityFilters,
      picker: TDatePicker
    ) => {
      if (isNaN(moment(e.target.value).valueOf())) {
        if (hadNoValue) {
          e.target.classList.remove("has-value");
          return;
        }
        handleSetStateDate(moment().format(onlyMonth ? "YYYY-MM" : "YYYY-MM-DD"), key);
        handleBlurDate?.({ [key]: moment().format(onlyMonth ? "YYYY-MM" : "YYYY-MM-DD") });

        return;
      }

      if (onlyMonth || noValidateToCurrent) {
        return;
      }
      if (moment(e.target.value).valueOf() > picker.maxValue) {
        handleSetStateDate(picker.maxDate, key);
        handleBlurDate?.({ [key]: picker.maxDate });
        return;
      }

      if (moment(e.target.value).valueOf() < picker.minValue) {
        handleSetStateDate(picker.minDate, key);
        handleBlurDate?.({ [key]: picker.minDate });
        return;
      }

      handleSetStateDate(moment().format(e.target.value), key);
      handleBlurDate?.({ [key]: e.target.value });
    },
    [handleBlurDate, handleSetStateDate, onlyMonth, noValidateToCurrent, hadNoValue]
  );

  const handleFocusInputDate = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (hadNoValue && !e.target.value) {
        e.target.classList.add("has-value");
      }
    },
    [hadNoValue]
  );

  const renderStringOfDate = useCallback((date: number) => {
    return date >= 10 ? date : `0${date}`;
  }, []);

  const getMaxDateOfMonth = useCallback((month: number) => {
    switch (month) {
      case 1:
      case 3:
      case 5:
      case 7:
      case 8:
      case 10:
      case 12:
        return 31;
      case 2:
        return 28;
      default:
        return 30;
    }
  }, []);

  const checkValidateDateOfMonth = useCallback(
    (date: string, month: number, isFromDate = false) => {
      const maxDate = +moment(date).endOf("month").format("DD");
      const currentMonth = moment(new Date().valueOf()).format("MM");
      return isFromDate
        ? "01"
        : month === +currentMonth
        ? moment().format("DD")
        : renderStringOfDate(maxDate);
    },
    [renderStringOfDate]
  );

  const handleStringOfDate = useCallback(
    (date: string, isPrev = false, isFromDate: boolean, isOverwriteDefault = false) => {
      const [year, month, day] = date.split("-");
      if (onlyMonth) {
        return `${isPrev ? +year - 1 : +year + 1}-${+month === 1 ? "01" : month}`;
      }
      if (arrowForDate && !isOverwriteDefault) {
        const newDay = isPrev
          ? +day === 1
            ? renderStringOfDate(getMaxDateOfMonth(+month > 1 ? +month - 1 : 12))
            : renderStringOfDate(+day - 1)
          : +day < getMaxDateOfMonth(+month)
          ? renderStringOfDate(+day + 1)
          : "01";
        const newMonth = isPrev
          ? renderStringOfDate(+newDay > +day ? (+month > 1 ? +month - 1 : 12) : +month)
          : renderStringOfDate(+newDay < +day ? (+month < 12 ? +month + 1 : 1) : +month);
        const newYear = isPrev
          ? +newMonth === 12 && +month === 1
            ? +year - 1
            : +year
          : +newMonth === 1 && +month === 12
          ? +year + 1
          : +year;
        return `${newYear}-${newMonth}-${newDay}`;
      }
      const newMonth = isPrev
        ? +month === 1
          ? 12
          : renderStringOfDate(+month - 1)
        : +month === 12
        ? "01"
        : renderStringOfDate(+month + 1);
      const newYear = isPrev
        ? +newMonth === 12 && +month === 1
          ? +year - 1
          : +year
        : +newMonth === 1 && +month === 12
        ? +year + 1
        : +year;
      const newDay = checkValidateDateOfMonth(`${newYear}-${newMonth}`, +newMonth, isFromDate);
      const stringOfDate = `${newYear}-${newMonth}-${newDay}`;
      return stringOfDate;
    },
    [checkValidateDateOfMonth, renderStringOfDate, arrowForDate, getMaxDateOfMonth, onlyMonth]
  );

  const handleInputDate = useCallback(
    (
      isPrev = false,
      overCurrentDate = false,
      isArrow = false,
      overwriteArrowDefaultFnc = false
    ) => {
      if (overCurrentDate) {
        return;
      }
      let datePicked = { from: "", to: "" };
      const fromDateString = handleStringOfDate(fromDate, isPrev, true, overwriteArrowDefaultFnc);
      const toDateString = handleStringOfDate(toDate, isPrev, false, overwriteArrowDefaultFnc);
      handleSetStateDate(fromDateString, DATEPICKER_FROM);
      datePicked.from = fromDateString;
      if (hasFromTo || hadBothMonthAndDate) {
        handleSetStateDate(toDateString, DATEPICKER_TO);
        datePicked.to = toDateString;
      }
      handleChangeDate?.(datePicked, isArrow);
    },
    [
      handleStringOfDate,
      handleChangeDate,
      handleSetStateDate,
      fromDate,
      toDate,
      hasFromTo,
      hadBothMonthAndDate,
    ]
  );

  return (
    <div className={classNames("col-span-2 px-5", classNameRoot)}>
      <div className={`${customClass ? customClass : "mt-4 flex justify-end"}`}>
        <div
          className={classNames(
            "flex gap-x-2 text-right",
            customClassBetweenDate ? customClassBetweenDate : ""
          )}
        >
          <div className="relative flex items-center gap-x-2">
            {hasTitle && <div>From</div>}
            {hadBothMonthAndDate && hasArrow && (
              <div
                className="p-[12px] rounded-[12px] input-border border-2 cursor-pointer flex gap-[2px]"
                onClick={() => handleInputDate(true, false, true, true)}
              >
                <div className="w-0 h-0 border-solid border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-r-[10px] border-r-[#000]"></div>
                <div className="w-0 h-0 border-solid border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-r-[10px] border-r-[#000]"></div>
              </div>
            )}
            {hasArrow && (
              <div
                className="p-[12px] rounded-[12px] input-border border-2 cursor-pointer"
                onClick={() => handleInputDate(true, false, true)}
              >
                <div className="w-0 h-0 border-solid border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-r-[10px] border-r-[#000]"></div>
              </div>
            )}
            <Input
              type={onlyMonth ? "month" : "date"}
              className={cn(
                "input-sm input-border cursor-pointer input-date",
                customClassForInput ? customClassForInput : ""
              )}
              value={fromDate}
              onChange={(e) => handleChangeInputDate(e, DATEPICKER_FROM)}
              onBlur={(e) => handleBlurInputDate(e, DATEPICKER_FROM, fromDatePicker)}
              onFocus={(e) => handleFocusInputDate(e)}
              min={fromDatePicker.minDate}
              max={!hasFromTo && noValidateToCurrent ? undefined : fromDatePicker.maxDate}
              placeholder="From"
              required={true}
            />
          </div>
          {customStringBetweenDateInput && (
            <div className="mx-[10px] flex items-center">{customStringBetweenDateInput}</div>
          )}
          {hasFromTo && (
            <div className="relative flex items-center gap-x-2">
              {hasTitle && <div>To</div>}
              <Input
                type={onlyMonth ? "month" : "date"}
                className={cn(
                  "input-sm input-border cursor-pointer input-date",
                  customClassForInput ? customClassForInput : ""
                )}
                value={toDate}
                onChange={(e) => handleChangeInputDate(e, DATEPICKER_TO)}
                onBlur={(e) => handleBlurInputDate(e, DATEPICKER_TO, toDatePicker)}
                onFocus={(e) => handleFocusInputDate(e)}
                min={toDatePicker.minDate}
                max={noValidateToCurrent ? undefined : toDatePicker.maxDate}
                placeholder="To"
                required={true}
              />
            </div>
          )}
          {hasArrow && (
            <div
              className={cn(
                "p-[12px] rounded-[12px] input-border border-2 cursor-pointer",
                !hasFromTo &&
                  !noValidateToCurrent &&
                  moment(fromDatePicker.maxDate).valueOf() <= moment(fromDate).valueOf() &&
                  "bg-[#17171738] cursor-not-allowed"
              )}
              onClick={() =>
                handleInputDate(
                  false,
                  !hasFromTo &&
                    !noValidateToCurrent &&
                    moment(fromDatePicker.maxDate).valueOf() <= moment(fromDate).valueOf(),
                  true
                )
              }
            >
              <div className="w-0 h-0 border-solid border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-l-[10px] border-l-[#000]"></div>
            </div>
          )}
          {hadBothMonthAndDate && hasArrow && (
            <div
              className={cn(
                "p-[12px] rounded-[12px] input-border border-2 cursor-pointer flex gap-[2px]",
                !hasFromTo &&
                  !noValidateToCurrent &&
                  moment(fromDatePicker.maxDate).valueOf() <= moment(fromDate).valueOf() &&
                  "bg-[#17171738] cursor-not-allowed"
              )}
              onClick={() =>
                handleInputDate(
                  false,
                  !hasFromTo &&
                    !noValidateToCurrent &&
                    moment(fromDatePicker.maxDate).valueOf() <= moment(fromDate).valueOf(),
                  true,
                  true
                )
              }
            >
              <div className="w-0 h-0 border-solid border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-l-[10px] border-l-[#000]"></div>
              <div className="w-0 h-0 border-solid border-t-[5px] border-t-transparent border-b-[5px] border-b-transparent border-l-[10px] border-l-[#000]"></div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DatePicker;
