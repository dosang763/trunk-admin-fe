import classNames from "classnames";
import moment from "moment";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MAX_DATE } from "../constants/constant";
import { TOverallStatistics } from "../features/overallStatistics/overallStatisticsAPI";
import { adminOverallStatisticsActions } from "../features/overallStatistics/overallStatisticSlice";
import { TRefOverall } from "../features/refOverall/refOverallAPI";
import { refOverallActions } from "../features/refOverall/refOverallSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { convertDateNumber, formatIntBalance, shortenString } from "../utils/format";
import { Button } from "./bases/Button";
import CustomTable, { TTrTable } from "./commons/CustomTable";
import DatePicker from "./commons/DatePicker";

const RefOverallDaily = () => {
  const dispatch = useAppDispatch();
  const { filtersDaily, dailyList, filtersDailyAfterSearch, currentRef } = useAppSelector(
    (state) => state.refOverall,
  );
  const [errorMsg, setErrorMsg] = useState<string>("");

  const [listBody, setListBody] = useState<TTrTable[]>([]);
  const [indexHovered, setIndexHovered] = useState<number>(-1);
  const [heightThSecondLine, setHeightTh] = useState(0);

  const getDataBaseOnDate = useCallback(() => {
    const rangeOfDate =
      (moment(filtersDailyAfterSearch.to).valueOf() -
        moment(filtersDailyAfterSearch.from).valueOf()) /
      1000 /
      60 /
      60 /
      24;
    return rangeOfDate;
  }, [filtersDailyAfterSearch.to, filtersDailyAfterSearch.from]);

  const handleSearch = useCallback(() => {
    dispatch(refOverallActions.handleChangeStateSearch(true));
  }, [dispatch]);

  const handleChangeDate = useCallback(
    (value: string, key: string, isArrow?: boolean) => {
      dispatch(
        refOverallActions.handleChangeFilterDaily({
          [key]: value,
        }),
      );
      if (isArrow) {
        handleSearch();
      }
    },
    [dispatch, handleSearch],
  );

  const listHeader = useMemo(() => {
    return [
      {
        listTd: [
          {
            value: "Ref",
            rowSpan: 2,
            customClass: "left-0 !z-[3] max-w-[100%] min-w-[170px]",
          },
          {
            value: "Views",
            rowSpan: 2,
          },
          {
            value: "DAU",
            rowSpan: 2,
          },
          {
            value: "Log-in",
            rowSpan: 2,
          },
          {
            value: "Wallet Creation",
            rowSpan: 2,
          },
          {
            value: "Sign-up for TOO3",
            columnSpan: 2,
            customClass: "sign-ups-col",
          },
          {
            value: "Sign-up for Toomics",
            columnSpan: 2,
            customClass: "sign-ups-col",
          },
          {
            value: "First ENE Earning",
            columnSpan: 2,
            customClass: "sign-ups-col",
          },
        ],
      },
      {
        listTd: [
          {
            value: "Count",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Sign-up Rate",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Count",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Sign-up Rate",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Count",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Earning Rate",
            customStyle: {
              top: heightThSecondLine,
            },
          },
        ],
      },
    ];
  }, [heightThSecondLine]);

  const generateDefaultBodyRow = useCallback((date?: string) => {
    return {
      views: "0",
      DAU: "0",
      login: "0",
      walletCreation: "0",
      signUpCount: "0",
      mission1: "0",
      mission2: "0",
      mission3: "0",
      ref: "0",
      ownerEmail: "0",
      ownerId: "0",
      Date: date ? date : "Total",
    };
  }, []);

  const calculateTotal = useCallback(() => {
    const total = generateDefaultBodyRow() as TRefOverall;
    dailyList.forEach((ele, index) => {
      for (const props in ele) {
        if (props !== "Date") {
          total[props] = (+ele[props] + (index > 0 ? +total[props] : 0)).toString();
        }
      }
    });
    return total;
  }, [dailyList, generateDefaultBodyRow]);

  const generateDateString = useCallback((previousDate: string) => {
    const maxDate = moment(previousDate.toString()).endOf("month").format("DD");
    const [year, month, date] = previousDate.split("-");
    return `${+month === 12 && +date === +maxDate ? +year + 1 : year}-${
      +date === +maxDate ? convertDateNumber(+month === 12 ? "01" : +month + 1) : month
    }-${+date === +maxDate ? "01" : convertDateNumber(+date + 1)}`;
  }, []);

  const generateArrayDate = useCallback(() => {
    const row = getDataBaseOnDate() + 1;
    let previousDate = filtersDailyAfterSearch.from,
      date = "";
    const newArr = Array(row)
      .fill(generateDefaultBodyRow())
      .map((ele, index) => {
        if (index !== 0) {
          date = generateDateString(previousDate);
          previousDate = date;
        }
        return {
          ...ele,
          Date: index === 0 ? filtersDailyAfterSearch.from : date,
        };
      });
    return newArr.reverse();
  }, [filtersDailyAfterSearch, getDataBaseOnDate, generateDateString, generateDefaultBodyRow]);

  const renderTd = useCallback(
    (ele: TRefOverall, text: string, index: number, addFloatNumber = false) => {
      return (
        <td
          key={index}
          className={classNames(
            "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-right border-t-0 border-l-0",
            ele.Date === "Total" && "sticky bottom-0 bg-[#fff] h-[33px] border-t-[1px]",
            index === 0 && "sticky left-0 bg-[#fff] z-[1]",
          )}
          style={{
            backgroundColor: index === indexHovered ? "#f5f5f5" : "",
          }}
          onMouseEnter={() => setIndexHovered(index)}
          onMouseLeave={() => setIndexHovered(-1)}
        >
          {}
          {`${
            ele.Date === "Total" && text === "-"
              ? text
              : addFloatNumber
                ? shortenString((+text).toFixed(2).toString(), 10, true)
                : shortenString(formatIntBalance(text as string), 10, true)
          }`}
        </td>
      );
    },
    [indexHovered],
  );

  const handleRenderBodyTable = useCallback(() => {
    const total = calculateTotal();
    const newArrDate = generateArrayDate();
    const listBody = [...newArrDate, total].map((ele) => {
      const newEle =
        ele.Date === "Total"
          ? ele
          : dailyList.find((e) => moment(e.Date).format("YYYY-MM-DD") === ele.Date);
      return {
        listTd: [
          {
            value: ele.Date === "Total" ? "Total" : moment(ele.Date).format("YYYY-MM-DD"),
            render: (text: string, index: number) => {
              return (
                <td
                  key={index}
                  className={classNames(
                    "font-primary min-w-[80px] px-3 py-1 border border-solid border-[#1717171a] text-center border-t-0 border-l-0",
                    ele.Date === "Total" && "sticky bottom-0 bg-[#fff] h-[33px] border-t-[1px]",
                    index === 0 && "sticky left-0 bg-[#fff] z-[1]",
                  )}
                >
                  <div className="flex justify-between">
                    <div>{(text as string) + " "}</div>
                    {ele.Date !== "Total" && (
                      <Link
                        href={{
                          pathname: "/statistics/referral-stats",
                          query: {
                            date: moment(ele.Date).format("YYYY-MM-DD"),
                            currentRef,
                          },
                        }}
                      >
                        <a
                          className={classNames(
                            "text-[#000]",
                            moment(ele.Date).format("ddd") === "Sat" && "!text-[#006dff]",
                            moment(ele.Date).format("ddd") === "Sun" && "!text-[#DC413A]",
                          )}
                          target="_blank"
                        >
                          ({moment(ele.Date).format("ddd")})
                        </a>
                      </Link>
                    )}
                  </div>
                </td>
              );
            },
          },
          {
            value: newEle && newEle.views ? newEle.views : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.DAU ? (newEle.ref === "Total" ? "-" : newEle.DAU) : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.login ? newEle.login : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.walletCreation ? newEle.walletCreation : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.mission1 ? newEle.mission1 : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value:
              newEle && +newEle.mission1 !== 0 && +newEle.views !== 0
                ? ((+newEle.mission1 / +newEle.views) * 100).toFixed(2)
                : 0,
            render: (text: string, index: number) => {
              return (
                <td
                  key={index}
                  className={classNames(
                    "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-right border-t-0 border-l-0",
                    ele.Date === "Total" && "sticky bottom-0 bg-[#fff] h-[33px] border-t-[1px]",
                    index === 0 && "sticky left-0 bg-[#fff] z-[1]",
                  )}
                  style={{
                    backgroundColor: index === indexHovered ? "#f5f5f5" : "",
                  }}
                  onMouseEnter={() => setIndexHovered(index)}
                  onMouseLeave={() => setIndexHovered(-1)}
                >
                  {`${text ? shortenString(formatIntBalance(text as string), 10, true) : "0.00"}`} %
                </td>
              );
            },
          },
          {
            value: newEle && newEle.mission2 ? newEle.mission2 : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value:
              newEle && +newEle.mission2 !== 0 && +newEle.mission1 !== 0
                ? ((+newEle.mission2 / +newEle.mission1) * 100).toFixed(2)
                : 0,
            render: (text: string, index: number) => {
              return (
                <td
                  key={index}
                  className={classNames(
                    "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-right border-t-0 border-l-0",
                    ele.Date === "Total" && "sticky bottom-0 bg-[#fff] h-[33px] border-t-[1px]",
                    index === 0 && "sticky left-0 bg-[#fff] z-[1]",
                  )}
                  style={{
                    backgroundColor: index === indexHovered ? "#f5f5f5" : "",
                  }}
                  onMouseEnter={() => setIndexHovered(index)}
                  onMouseLeave={() => setIndexHovered(-1)}
                >
                  {`${text ? shortenString(formatIntBalance(text as string), 10, true) : "0.00"}`} %
                </td>
              );
            },
          },
          {
            value: newEle && newEle.mission3 ? newEle.mission3 : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value:
              newEle && +newEle.mission3 !== 0 && +newEle.mission2 !== 0
                ? ((+newEle.mission3 / +newEle.mission2) * 100).toFixed(2)
                : 0,
            render: (text: string, index: number) => {
              return (
                <td
                  key={index}
                  className={classNames(
                    "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-right border-t-0 border-l-0",
                    ele.Date === "Total" && "sticky bottom-0 bg-[#fff] h-[33px] border-t-[1px]",
                    index === 0 && "sticky left-0 bg-[#fff] z-[1]",
                  )}
                  style={{
                    backgroundColor: index === indexHovered ? "#f5f5f5" : "",
                  }}
                  onMouseEnter={() => setIndexHovered(index)}
                  onMouseLeave={() => setIndexHovered(-1)}
                >
                  {`${text ? shortenString(formatIntBalance(text as string), 10, true) : "0.00"}`} %
                </td>
              );
            },
          },
        ],
      };
    });
    setListBody(listBody as TTrTable[]);
  }, [dailyList, calculateTotal, generateArrayDate, indexHovered, renderTd, currentRef]);

  useEffect(() => {
    handleRenderBodyTable();
  }, [dailyList, indexHovered]);

  useEffect(() => {
    const heightTh = document.querySelector(".sign-ups-col")?.clientHeight;
    if (heightTh) {
      setHeightTh(heightTh + 1);
    }
  }, [dailyList]);

  return (
    <>
      <div className="flex items-center">
        <div>Select Month</div>
        <DatePicker
          hasFromTo={true}
          hasArrow={true}
          handleChangeDate={handleChangeDate}
          handleBlurDate={handleChangeDate}
          from={filtersDaily.from}
          to={filtersDaily.to}
          customClass={"justify-start"}
          noValidateToCurrent={true}
          hadBothMonthAndDate={true}
          arrowForDate={true}
        />
        <Button onClick={handleSearch} className="btn-primary font-input px-3 py-[10px] rounded-lg">
          Search
        </Button>
      </div>
      <div className="mt-3 h-[24px]">
        {errorMsg && <div className="text-[#D72E33] text-[14px]">{errorMsg}</div>}
      </div>

      <div className="mt-5">
        <CustomTable
          listHeader={listHeader}
          listBody={listBody}
          isStickyHeader={true}
          customClass="max-h-[70vh] !border-t-[1px] !border-l-[1px] !border-[#1717171a]"
          customClassTable="!border-separate !border-spacing-0 !border-0"
          hoverLineTable={true}
        />
      </div>
    </>
  );
};

export default RefOverallDaily;
