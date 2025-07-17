import classNames from "classnames";
import moment from "moment";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MAX_DATE } from "../constants/constant";
import { TOverallStatistics } from "../features/overallStatistics/overallStatisticsAPI";
import { adminOverallStatisticsActions } from "../features/overallStatistics/overallStatisticSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { convertDateNumber, formatIntBalance, shortenString } from "../utils/format";
import { Button } from "./bases/Button";
import CustomTable, { CustomTableColumnDef } from "./commons/CustomTable";
import DatePicker from "./commons/DatePicker";
import AppTextWithTooltip from "./bases/AppTextWithTooltip";
import { formatDate } from "../utils/formatDate";

const OverallStatisticsDaily = () => {
  const dispatch = useAppDispatch();
  const { filtersDaily, dailyList, filtersDailyAfterSearch } = useAppSelector(
    (state) => state.adminOverallStatistics
  );
  const [errorMsg] = useState<string>("");

  const [listBody, setListBody] = useState<any[]>([]);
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

  const validateDateInput = useCallback(() => {
    const rangeOfDate = getDataBaseOnDate();
    return rangeOfDate < MAX_DATE;
  }, [getDataBaseOnDate]);

  const handleSearch = useCallback(() => {
    // const validate = validateDateInput();
    // setErrorMsg(validate ? "" : "Maximum filtered period: 90 days");
    // if (validate) {
    dispatch(adminOverallStatisticsActions.handleChangeStateSearch(true));
    // }
  }, [validateDateInput, dispatch]);

  const handleChangeDate = useCallback(
    (value: string, key: string, isArrow?: boolean) => {
      dispatch(
        adminOverallStatisticsActions.handleChangeFilterDaily({
          [key]: value,
        })
      );
      if (isArrow) {
        handleSearch();
      }
    },
    [dispatch, handleSearch]
  );

  const listHeader = useMemo(() => {
    return [
      {
        listTd: [
          {
            value: "Date",
            rowSpan: 2,
            width: "170px",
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
            value: "Sign-Ups",
            columnSpan: 2,
            customClass: "sign-ups-col",
          },
          {
            value: "Delete Account",
            rowSpan: 2,
          },
          {
            value: "Spending (FLKZ)",
            columnSpan: 2,
          },
          {
            value: "Spending (EP)",
            columnSpan: 2,
          },
          {
            value: "Earning (FLKZ)",
            columnSpan: 2,
          },
          {
            value: "Earning (EP)",
            columnSpan: 2,
          },
          {
            value: "Marketplace",
            columnSpan: 4,
          },
          {
            value: "S -> Wallet (FLKZ)",
            columnSpan: 2,
          },
          {
            value: "S -> Wallet (NFT)",
          },
          {
            value: "Wallet -> S (FLKZ)",
            columnSpan: 2,
          },
          {
            value: "Wallet -> S (NFT)",
          },
          {
            value: "Swap",
            columnSpan: 2,
          },
          {
            value: "Burn",
            columnSpan: 2,
          },
          {
            value: "Fee (FLKZ)",
            columnSpan: 2,
            rowSpan: 2,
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
            value: "Coins",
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
            value: "Coins",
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
            value: "Coins",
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
            value: "Coins",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Listing",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Cancel",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Sold",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Volume",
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
            value: "Coins",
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
            value: "Count",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "Coins",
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
            value: "FLKZ",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "EP",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "FLKZ",
            customStyle: {
              top: heightThSecondLine,
            },
          },
          {
            value: "EP",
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
      deleteAccountCount: "0",
      walletCreation: "0",
      signUpCount: "0",
      spendingSGTCount: "0",
      spendingSGTCoin: "0",
      spendingSRTCount: "0",
      spendingSRTCoin: "0",
      earningSGTCount: "0",
      earningSGTCoin: "0",
      earningSRTCount: "0",
      earningSRTCoin: "0",
      sWalletSGTCount: "0",
      sWalletSGTCoin: "0",
      sWalletNftCount: "0",
      sWalletNftCoin: "0",
      walletSSGTCount: "0",
      walletSSGTCoin: "0",
      walletSNftCount: "0",
      walletSNftCoin: "0",
      swapSGT: "0",
      swapSRT: "0",
      burnSGT: "0",
      burnSRT: "0",
      feeSGT: "0",
      feeSRT: "0",
      listing: "0",
      cancel: "0",
      sold: "0",
      volume: "0",
      Date: date ? date : "Total",
    };
  }, []);

  const calculateTotal = useCallback(() => {
    const total = generateDefaultBodyRow() as TOverallStatistics;
    // dailyList.forEach((ele, index) => {
    //   for (const props in ele) {
    //     if (props !== "Date") {
    //       total[props] = (+ele[props] + (index > 0 ? +total[props] : 0)).toString();
    //     }
    //   }
    // });
    return total;
  }, [dailyList, generateDefaultBodyRow]);

  const generateDateString = useCallback((previousDate: string) => {
    const maxDay = moment(previousDate.toString()).endOf("month").format("DD");
    const [year, month, day] = previousDate.split("-");
    const date = `${+month === 12 && +day === +maxDay ? +year + 1 : year}-${
      +day === +maxDay ? convertDateNumber(+month === 12 ? "01" : +month + 1) : month
    }-${+day === +maxDay ? "01" : convertDateNumber(+day + 1)}`;
    return moment(date).format("YYYY-MM-DD");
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
    (ele: TOverallStatistics, text: string, index: number, addFloatNumber = false) => {
      return (
        <td
          key={index}
          className={classNames(
            "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-right border-t-0 border-l-0",
            ele.Date === "Total" && "sticky bottom-0 bg-[#fff] h-[33px] border-t-[1px]",
            index === 0 && "sticky left-0 bg-[#fff] z-[1]"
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
    [indexHovered]
  );

  const handleRenderBodyTable = useCallback(() => {
    // if (dailyList.length === 0) {
    //     const listBody = [
    //         {
    //             listTd: [
    //                 {
    //                     value: "No data found",
    //                     render: (text: string, index: number) => {
    //                         return (
    //                             <td
    //                                 colSpan={
    //                                     listHeader[0].listTd.length +
    //                                     listHeader[1].listTd.length -
    //                                     2
    //                                 }
    //                                 key={index}
    //                                 className="font-primary min-w-[100px] px-3 py-5 border border-solid border-[#1717171a] text-center"
    //                             >
    //                                 {(text as string) + " "}
    //                             </td>
    //                         );
    //                     },
    //                 },
    //             ],
    //         },
    //     ];
    //     setListBody(listBody as TTrTable[]);
    //     return;
    // }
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
                    index === 0 && "sticky left-0 bg-[#fff] z-[1]"
                  )}
                >
                  <div className="flex justify-between">
                    <div>{(text as string) + " "}</div>
                    {/* {ele.Date !== "Total" && (
                      <Link
                        passHref
                        href={{
                          pathname: "/statistics/overall-stats",
                          query: {
                            date: moment(ele.Date).format("YYYY-MM-DD"),
                          },
                        }}
                        className={classNames(
                          "text-[#000]",
                          moment(ele.Date).format("ddd") === "Sat" && "!text-[#006dff]",
                          moment(ele.Date).format("ddd") === "Sun" && "!text-[#DC413A]"
                        )}
                      >
                        ({moment(ele.Date).format("ddd")})
                      </Link>
                    )} */}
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
            value: newEle && newEle.DAU ? (newEle.Date === "Total" ? "-" : newEle.DAU) : 0,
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
            value: newEle && newEle.signUpCount ? newEle.signUpCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value:
              newEle && +newEle.signUpCount !== 0 && +newEle.views !== 0
                ? ((+newEle.signUpCount / +newEle.views) * 100).toFixed(2)
                : 0,
            render: (text: string, index: number) => {
              return (
                <td
                  key={index}
                  className={classNames(
                    "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-right border-t-0 border-l-0",
                    ele.Date === "Total" && "sticky bottom-0 bg-[#fff] h-[33px] border-t-[1px]",
                    index === 0 && "sticky left-0 bg-[#fff] z-[1]"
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
            value: newEle && newEle.deleteAccountCount ? newEle.deleteAccountCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.spendingSGTCount ? newEle.spendingSGTCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.spendingSGTCoin ? newEle.spendingSGTCoin : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.spendingSRTCount ? newEle.spendingSRTCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.spendingSRTCoin ? newEle.spendingSRTCoin : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.earningSGTCount ? newEle.earningSGTCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            // value: formatIntBalance(
            //     newEle && newEle.earningSGTCoin ? newEle.earningSGTCoin : 0
            // ),
            value: newEle && newEle.earningSGTCoin ? newEle.earningSGTCoin : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.earningSRTCount ? newEle.earningSRTCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.earningSRTCoin ? newEle.earningSRTCoin : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.listing ? newEle.listing : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.cancel ? newEle.cancel : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.sold ? newEle.sold : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.volume ? newEle.volume : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.sWalletSGTCount ? newEle.sWalletSGTCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.sWalletSGTCoin ? newEle.sWalletSGTCoin : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.sWalletNftCount ? newEle.sWalletNftCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.walletSSGTCount ? newEle.walletSSGTCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.walletSSGTCoin ? newEle.walletSSGTCoin : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.walletSNftCount ? newEle.walletSNftCount : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: newEle && newEle.swapSGT ? newEle.swapSGT : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.swapSRT ? newEle.swapSRT : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.burnSGT ? newEle.burnSGT : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.burnSRT ? newEle.burnSRT : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
          {
            value: newEle && newEle.feeSGT ? newEle.feeSGT : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index, true);
            },
          },
        ],
      };
    });
    setListBody(listBody as any[]);
  }, [dailyList, calculateTotal, generateArrayDate, indexHovered, renderTd]);

  useEffect(() => {
    handleRenderBodyTable();
  }, [dailyList, indexHovered]);

  useEffect(() => {
    const heightTh = document.querySelector(".sign-ups-col")?.clientHeight;
    if (heightTh) {
      setHeightTh(heightTh + 1);
    }
  }, [dailyList]);

  const STATS_COLUMNS: CustomTableColumnDef<TOverallStatistics>[] = [
    {
      field: "createdAt",
      headerName: "Date",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Views",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "DAU",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Login",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Sign-ups",
      colSpan: 2,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Sign-ups",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Sign-up Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Account Deletions",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Adult Verification",
      colSpan: 2,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Verified",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Verification Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "First Purchase",
      colSpan: 4,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Purchase Attempt",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Purchase",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Amount",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Purchase Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Re-Purchase",
      colSpan: 3,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Purchase",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Amount",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Purchase Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Total Purchase",
      colSpan: 3,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Purchase",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Amount",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "createdAt",
      headerName: "Purchase Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
  ];

  return (
    <>
      <div className="flex items-center">
        <div>Select Month</div>
        <DatePicker
          hasFromTo={true}
          hasArrow={true}
          // handleChangeDate={handleChangeDate}
          // handleBlurDate={handleChangeDate}
          from={filtersDaily.from}
          to={filtersDaily.to}
          customClass={"justify-start"}
          noValidateToCurrent={true}
          arrowForDate={filtersDaily.from === filtersDaily.to}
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
          columns={STATS_COLUMNS}
          rows={[]}
          // customClass="max-h-[70vh] !border-t-[1px] !border-l-[1px] !border-[#1717171a]"
          // customClassTable="!border-separate !border-spacing-0 !border-0"
          // hoverLineTable={true}
        />
        {/* <CustomTable
          listHeader={listHeader}
          listBody={listBody}
          isStickyHeader={true}
          customClass="max-h-[70vh] !border-t-[1px] !border-l-[1px] !border-[#1717171a]"
          customClassTable="!border-separate !border-spacing-0 !border-0"
          hoverLineTable={true}
        /> */}
      </div>
    </>
  );
};

export default OverallStatisticsDaily;
