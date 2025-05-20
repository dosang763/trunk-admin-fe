import classNames from "classnames";
import moment from "moment";
import { useCallback, useEffect, useMemo, useState } from "react";
import { TOverallStatistics } from "../features/overallStatistics/overallStatisticsAPI";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { formatIntBalance, shortenString } from "../utils/format";
import { Button } from "./bases/Button";
import CustomTable, { TTrTable } from "./commons/CustomTable";
import DatePicker from "./commons/DatePicker";
import { refOverallActions } from "../features/refOverall/refOverallSlice";
import { TRefOverall } from "../features/refOverall/refOverallAPI";

const RefOverallHourly = () => {
  const dispatch = useAppDispatch();
  const { filtersHourly, hourlyList } = useAppSelector((state) => state.refOverall);

  const [listBody, setListBody] = useState<TTrTable[]>([]);
  const [indexHovered, setIndexHovered] = useState<number>(-1);
  const [heightThSecondLine, setHeightTh] = useState(0);

  const handleSearch = useCallback(() => {
    dispatch(refOverallActions.handleChangeStateSearch(true));
  }, [dispatch]);

  const handleChangeDate = useCallback(
    (value: string, key: string, isArrow?: boolean) => {
      dispatch(
        refOverallActions.handleChangeFilterHourly({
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

  const calculateTotal = useCallback(() => {
    const total = {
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
      Date: "Total",
    } as TRefOverall;
    hourlyList.forEach((ele, index) => {
      for (const props in ele) {
        if (props !== "Date" && props) {
          total[props] = (+ele[props] + (index > 0 ? +total[props] : 0)).toString();
        }
      }
    });
    return total;
  }, [hourlyList]);

  const renderTd = useCallback(
    (ele: TRefOverall, text: string, index: number, addFloatNumber = false) => {
      return (
        <td
          key={index}
          className={classNames(
            "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-right border-t-0 border-l-0",
            ele.Date === "Total" && "sticky bottom-0 bg-[#fff] border-t-[1px]",
            index === 0 && "sticky left-0 bg-[#fff] z-[1]",
          )}
          style={{
            backgroundColor: index === indexHovered ? "#f5f5f5" : "",
          }}
          onMouseEnter={() => setIndexHovered(index)}
          onMouseLeave={() => setIndexHovered(-1)}
        >
          {`${
            addFloatNumber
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
    const listBody = [...Array(24).fill(0), total].map((ele, index) => {
      const indexReverse: number = 23 - index;
      const newEle: any =
        ele.Date === "Total"
          ? ele
          : hourlyList.find((e) => +moment(e.createdAtUnique).format("HH") === indexReverse);
      return {
        listTd: [
          {
            value:
              ele.Date === "Total"
                ? "Total"
                : `${indexReverse < 10 ? "0" : ""}${indexReverse}~${
                    indexReverse + 1 < 10 ? "0" : ""
                  }${indexReverse + 1}`,
            render: (text: string, index: number) => {
              return (
                <td
                  key={index}
                  className={classNames(
                    "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-center border-t-0 border-l-0",
                    ele.Date === "Total" && "sticky bottom-0 bg-[#fff] border-t-[1px]",
                    index === 0 && "sticky left-0 bg-[#fff] z-[1]",
                  )}
                >
                  {(text as string) + " "}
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
  }, [hourlyList, calculateTotal, indexHovered, renderTd]);

  useEffect(() => {
    handleRenderBodyTable();
  }, [hourlyList, indexHovered]);

  useEffect(() => {
    const heightTh = document.querySelector(".sign-ups-col")?.clientHeight;
    if (heightTh) {
      setHeightTh(heightTh + 1);
    }
  }, [hourlyList]);

  return (
    <>
      <div className="flex items-center">
        <div>Select Day</div>
        <DatePicker
          hasFromTo={false}
          hasArrow={true}
          handleChangeDate={handleChangeDate}
          handleBlurDate={handleChangeDate}
          from={filtersHourly.from}
          to={filtersHourly.to}
          customClass={"justify-start"}
          arrowForDate={true}
          // noValidateToCurrent={true}
        />
        <Button onClick={handleSearch} className="btn-primary font-input px-3 py-[10px] rounded-lg">
          Search
        </Button>
      </div>
      <div className="mt-3 h-[24px]">
        {/* {errorMsg && <div className="text-[#D72E33] text-[14px]">{errorMsg}</div>} */}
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

export default RefOverallHourly;
