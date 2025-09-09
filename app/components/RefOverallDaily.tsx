import classNames from "classnames";
import { sum } from "lodash";
import moment from "moment";
import { useCallback, useEffect, useState } from "react";
import useLanguage from "../features/admin/useLanguage";
import { TDataRefOverallReturn, TRefOverall } from "../features/refOverall/refOverallAPI";
import { refOverallActions, refOverallAsyncActions } from "../features/refOverall/refOverallSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { TLanguageManagementData } from "../shared/types/adminLanguage.type";
import { convertDateNumber, formatIntBalance, shortenString } from "../utils/format";
import { Button } from "./bases/Button";
import SelectBox from "./bases/SelectBox";
import CustomTable, { CustomTableColumnDef } from "./commons/CustomTable";
import DatePicker from "./commons/DatePicker";

const RefOverallDaily = () => {
  const dispatch = useAppDispatch();
  const { filtersDaily, dailyList, filtersDailyAfterSearch, currentRef } = useAppSelector(
    (state) => state.refOverall
  );
  const { languageManagementList, getLanguage } = useLanguage();
  const [errorMsg] = useState<string>("");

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
    try {
      const params: any = {};

      if (filtersDaily.languageCode && filtersDaily.languageCode !== "") {
        params.languageCode = filtersDaily.languageCode;
      }
      if (filtersDaily.from && filtersDaily.from !== "") {
        params.startDate = filtersDaily.from;
      }
      if (filtersDaily.to && filtersDaily.to !== "") {
        params.endDate = filtersDaily.to;
      }

      dispatch(refOverallAsyncActions.fetchRefOverall(params));
    } catch {
      return;
    }
  }, [filtersDaily, currentRef, dispatch]);

  const handleChangeDate = useCallback(
    (value: string, key: string, isArrow?: boolean) => {
      dispatch(
        refOverallActions.handleChangeFilterDaily({
          [key]: value,
        })
      );
      if (isArrow) {
        handleSearch();
      }
    },
    [dispatch, handleSearch]
  );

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
    if (Array.isArray(dailyList)) {
      dailyList.forEach((ele, index) => {
        for (const props in ele) {
          if (props !== "Date") {
          }
        }
      });
    }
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

  // const renderTd = useCallback(
  //   (ele: TRefOverall, text: string, index: number, addFloatNumber = false) => {
  //     return (
  //       <td
  //         key={index}
  //         className={classNames(
  //           "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-right border-t-0 border-l-0",
  //           ele.Date === "Total" && "sticky bottom-0 bg-[#fff] h-[33px] border-t-[1px]",
  //           index === 0 && "sticky left-0 bg-[#fff] z-[1]"
  //         )}
  //         style={{
  //           backgroundColor: index === indexHovered ? "#f5f5f5" : "",
  //         }}
  //         onMouseEnter={() => setIndexHovered(index)}
  //         onMouseLeave={() => setIndexHovered(-1)}
  //       >
  //         {}
  //         {`${
  //           ele.Date === "Total" && text === "-"
  //             ? text
  //             : addFloatNumber
  //             ? shortenString((+text).toFixed(2).toString(), 10, true)
  //             : shortenString(formatIntBalance(text as string), 10, true)
  //         }`}
  //       </td>
  //     );
  //   },
  //   [indexHovered]
  // );

  // const handleRenderBodyTable = useCallback(() => {
  //   const total = calculateTotal();
  //   const newArrDate = generateArrayDate();
  //   const listBody = [...newArrDate, total].map((ele) => {
  //     const newEle =
  //       ele.Date === "Total"
  //         ? ele
  //         : dailyList.find((e) => moment(e.Date).format("YYYY-MM-DD") === ele.Date);
  //     return {
  //       listTd: [
  //         {
  //           value: ele.Date === "Total" ? "Total" : moment(ele.Date).format("YYYY-MM-DD"),
  //           render: (text: string, index: number) => {
  //             return (
  //               <td
  //                 key={index}
  //                 className={classNames(
  //                   "font-primary min-w-[80px] px-3 py-1 border border-solid border-[#1717171a] text-center border-t-0 border-l-0",
  //                   ele.Date === "Total" && "sticky bottom-0 bg-[#fff] h-[33px] border-t-[1px]",
  //                   index === 0 && "sticky left-0 bg-[#fff] z-[1]"
  //                 )}
  //               >
  // <div className="flex justify-between">
  //   <div>{(text as string) + " "}</div>
  //   {ele.Date !== "Total" && (
  //     <Link
  //       href={{
  //         pathname: "/statistics/referral-stats",
  //         query: {
  //           date: moment(ele.Date).format("YYYY-MM-DD"),
  //           currentRef,
  //         },
  //       }}
  //       className={classNames(
  //         "text-[#000]",
  //         moment(ele.Date).format("ddd") === "Sat" && "!text-[#006dff]",
  //         moment(ele.Date).format("ddd") === "Sun" && "!text-[#DC413A]"
  //       )}
  //       target="_blank"
  //     >
  //       ({moment(ele.Date).format("ddd")})
  //     </Link>
  //   )}
  // </div>
  //               </td>
  //             );
  //           },
  //         },
  //         {
  //           value: newEle && newEle.views ? newEle.views : 0,
  //           render: (text: string, index: number) => {
  //             return renderTd(ele, text, index);
  //           },
  //         },
  //         {
  //           value: newEle && newEle.DAU ? (newEle.ref === "Total" ? "-" : newEle.DAU) : 0,
  //           render: (text: string, index: number) => {
  //             return renderTd(ele, text, index);
  //           },
  //         },
  //         {
  //           value: newEle && newEle.login ? newEle.login : 0,
  //           render: (text: string, index: number) => {
  //             return renderTd(ele, text, index);
  //           },
  //         },
  //         {
  //           value: newEle && newEle.walletCreation ? newEle.walletCreation : 0,
  //           render: (text: string, index: number) => {
  //             return renderTd(ele, text, index);
  //           },
  //         },
  //         {
  //           value: newEle && newEle.mission1 ? newEle.mission1 : 0,
  //           render: (text: string, index: number) => {
  //             return renderTd(ele, text, index);
  //           },
  //         },
  //         {
  //           value:
  //             newEle && +newEle.mission1 !== 0 && +newEle.views !== 0
  //               ? ((+newEle.mission1 / +newEle.views) * 100).toFixed(2)
  //               : 0,
  //           render: (text: string, index: number) => {
  //             return (
  //               <td
  //                 key={index}
  //                 className={classNames(
  //                   "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-right border-t-0 border-l-0",
  //                   ele.Date === "Total" && "sticky bottom-0 bg-[#fff] h-[33px] border-t-[1px]",
  //                   index === 0 && "sticky left-0 bg-[#fff] z-[1]"
  //                 )}
  //                 style={{
  //                   backgroundColor: index === indexHovered ? "#f5f5f5" : "",
  //                 }}
  //                 onMouseEnter={() => setIndexHovered(index)}
  //                 onMouseLeave={() => setIndexHovered(-1)}
  //               >
  //                 {`${text ? shortenString(formatIntBalance(text as string), 10, true) : "0.00"}`} %
  //               </td>
  //             );
  //           },
  //         },
  //         {
  //           value: newEle && newEle.mission2 ? newEle.mission2 : 0,
  //           render: (text: string, index: number) => {
  //             return renderTd(ele, text, index);
  //           },
  //         },
  //         {
  //           value:
  //             newEle && +newEle.mission2 !== 0 && +newEle.mission1 !== 0
  //               ? ((+newEle.mission2 / +newEle.mission1) * 100).toFixed(2)
  //               : 0,
  //           render: (text: string, index: number) => {
  //             return (
  //               <td
  //                 key={index}
  //                 className={classNames(
  //                   "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-right border-t-0 border-l-0",
  //                   ele.Date === "Total" && "sticky bottom-0 bg-[#fff] h-[33px] border-t-[1px]",
  //                   index === 0 && "sticky left-0 bg-[#fff] z-[1]"
  //                 )}
  //                 style={{
  //                   backgroundColor: index === indexHovered ? "#f5f5f5" : "",
  //                 }}
  //                 onMouseEnter={() => setIndexHovered(index)}
  //                 onMouseLeave={() => setIndexHovered(-1)}
  //               >
  //                 {`${text ? shortenString(formatIntBalance(text as string), 10, true) : "0.00"}`} %
  //               </td>
  //             );
  //           },
  //         },
  //         {
  //           value: newEle && newEle.mission3 ? newEle.mission3 : 0,
  //           render: (text: string, index: number) => {
  //             return renderTd(ele, text, index);
  //           },
  //         },
  //         {
  //           value:
  //             newEle && +newEle.mission3 !== 0 && +newEle.mission2 !== 0
  //               ? ((+newEle.mission3 / +newEle.mission2) * 100).toFixed(2)
  //               : 0,
  //           render: (text: string, index: number) => {
  //             return (
  //               <td
  //                 key={index}
  //                 className={classNames(
  //                   "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-right border-t-0 border-l-0",
  //                   ele.Date === "Total" && "sticky bottom-0 bg-[#fff] h-[33px] border-t-[1px]",
  //                   index === 0 && "sticky left-0 bg-[#fff] z-[1]"
  //                 )}
  //                 style={{
  //                   backgroundColor: index === indexHovered ? "#f5f5f5" : "",
  //                 }}
  //                 onMouseEnter={() => setIndexHovered(index)}
  //                 onMouseLeave={() => setIndexHovered(-1)}
  //               >
  //                 {`${text ? shortenString(formatIntBalance(text as string), 10, true) : "0.00"}`} %
  //               </td>
  //             );
  //           },
  //         },
  //       ],
  //     };
  //   });
  //   setListBody(listBody as any[]);
  // }, [dailyList, calculateTotal, generateArrayDate, indexHovered, renderTd, currentRef]);

  // useEffect(() => {
  //   handleRenderBodyTable();
  // }, [dailyList, indexHovered]);

  const RE_OVERALL_COLUMNS: CustomTableColumnDef<TDataRefOverallReturn>[] = [
    {
      field: "date",
      headerName: "Date",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "center",
      isStickyHeader: true,
      classNameCell: "!min-w-[162px] !text-center",
      render: (rowItem) => {
        if (!rowItem.date) return "";
        return (
          <div className="flex justify-center gap-[5px]">
            <div>{(rowItem.date as string) + " "}</div>
            {rowItem.date !== "Total" && (
              <div
                // href=""
                // href={{
                //   pathname: "/statistics/referral-stats",
                //   query: {
                //     date: moment(row Item.date).format("YYYY-MM-DD"),
                //     currentRef,
                //   },
                // }}
                className={classNames(
                  "text-[#000]",
                  moment(rowItem.date).format("ddd") === "Sat" && "!text-[#006dff]",
                  moment(rowItem.date).format("ddd") === "Sun" && "!text-[#DC413A]"
                )}
                // target="_blank"
              >
                ({moment(rowItem.date).format("ddd")})
              </div>
            )}
          </div>
        );
      },
    },
    {
      field: "viewCount",
      headerName: "Views",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
      render(rowItem) {
        return <>{formatIntBalance(rowItem.viewCount)}</>;
      },
    },
    {
      field: "activeUsers",
      headerName: "DAU",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "loginCount",
      headerName: "Login",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "",
      headerName: "Sign-ups",
      colSpan: 2,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "newRegistrations",
      headerName: "Sign-ups",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "newRegistrations",
      headerName: "Sign-up Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render: (rowItem: TDataRefOverallReturn) => {
        const viewCount = Number(rowItem.viewCount) || 0;
        const newRegistrations = Number(rowItem.newRegistrations) || 0;
        const rate =
          viewCount > 0 ? `${((newRegistrations / viewCount) * 100).toFixed(2)}%` : "0.00%";
        return <div>{rate}</div>;
      },
    },
    {
      field: "deletedAccounts",
      headerName: "Account Deletions",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "",
      headerName: "Adult Verification",
      colSpan: 2,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "adultVerifiedCount",
      headerName: "Verified",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "adultVerifiedCount",
      headerName: "Verification Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        const newRegistrations = +rowItem.newRegistrations || 0;
        const adultVerifiedCount = +rowItem.adultVerifiedCount || 0;
        const value = newRegistrations > 0 ? (adultVerifiedCount / newRegistrations) * 100 : 0;
        return <>{value > 0 ? shortenString(value.toFixed(2).toString(), 10, true) : "0.00"}%</>;
      },
    },
    {
      field: "",
      headerName: "First Purchase",
      colSpan: 4,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "firstPurchaseAttemptCount",
      headerName: "Purchase Attempt",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "firstPurchaseCount",
      headerName: "Purchase",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "firstPurchaseAmount",
      headerName: "Amount",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "firstPurchaseCount",
      headerName: "Purchase Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        const value = (+rowItem.firstPurchaseCount / (+rowItem.newRegistrations || 1)) * 100;
        return <>{shortenString((+value).toFixed(2).toString(), 10, true)}%</>;
      },
    },
    {
      field: "",
      headerName: "Re-Purchase",
      colSpan: 3,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "rePurchaseCount",
      headerName: "Purchase",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "rePurchaseAmount",
      headerName: "Amount",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      format(value) {
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "rePurchaseCount",
      headerName: "Purchase Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        const value = (+rowItem.rePurchaseCount / (+rowItem.newRegistrations || 1)) * 100;
        return <>{shortenString((+value).toFixed(2).toString(), 10, true)}%</>;
      },
    },
    {
      field: "",
      headerName: "Total Purchase",
      colSpan: 3,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "totalPurchase",
      headerName: "Purchase",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        const value = +rowItem.firstPurchaseCount + +rowItem.rePurchaseCount;
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "totalPurchaseAmount",
      headerName: "Amount",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        const value = +rowItem.firstPurchaseAmount + +rowItem.rePurchaseAmount;
        return <>{formatIntBalance(value)}</>;
      },
    },
    {
      field: "totalPurchase",
      headerName: "Purchase Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
      render(rowItem) {
        const totalPurchase = +rowItem.firstPurchaseCount + +rowItem.rePurchaseCount;
        const value = (totalPurchase / (+rowItem.newRegistrations || 1)) * 100;
        return <>{shortenString((+value).toFixed(2).toString(), 10, true)}%</>;
      },
    },
  ];
  const renderTotal = useCallback(() => {
    return [
      () => <div>Total</div>,
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.viewCount))),
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.activeUsers))),
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.loginCount))),
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.newRegistrations))),
      (data: TDataRefOverallReturn[]) => {
        const totalViews = sum(data.map((i) => Number(i.viewCount)));
        const totalRegistrations = sum(data.map((i) => Number(i.newRegistrations)));
        return `${shortenString(
          ((Number(totalRegistrations) / (Number(totalViews) || 1)) * 100).toFixed(2).toString(),
          10,
          true
        )}%`;
      }, //Sign-up Rate
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.deletedAccounts))),
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.adultVerifiedCount))),
      (data: TDataRefOverallReturn[]) => {
        const totalVerified = sum(data.map((i) => Number(i.adultVerifiedCount)));
        const totalRegister = sum(data.map((i) => Number(i.newRegistrations)));
        return `${shortenString(
          ((Number(totalVerified) / (Number(totalRegister) || 1)) * 100).toFixed(2).toString(),
          10,
          true
        )}%`;
      }, //Verification Rate
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.firstPurchaseAttemptCount))),
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.firstPurchaseCount))),
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.firstPurchaseAmount))),
      (data: TDataRefOverallReturn[]) => {
        const totalFirstPurchase = sum(data.map((i) => Number(i.firstPurchaseCount)));
        const totalRegistrations = sum(data.map((i) => Number(i.newRegistrations)));
        return `${shortenString(
          ((Number(totalFirstPurchase) / (Number(totalRegistrations) || 1)) * 100)
            .toFixed(2)
            .toString(),
          10,
          true
        )}%`;
      }, //First Purchase Rate
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.rePurchaseCount))),
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.rePurchaseAmount))),
      (data: TDataRefOverallReturn[]) => {
        const totalRePurchase = sum(data.map((i) => Number(i.rePurchaseCount)));
        const totalRegistrations = sum(data.map((i) => Number(i.newRegistrations)));
        return `${shortenString(
          ((Number(totalRePurchase) / (Number(totalRegistrations) || 1)) * 100)
            .toFixed(2)
            .toString(),
          10,
          true
        )}%`;
      }, //Re-Purchase Rate
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.totalPurchase))),
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.totalPurchaseAmount))),
      (data: TDataRefOverallReturn[]) => {
        const totalPurchase = sum(
          data.map((i) => Number(i.firstPurchaseCount) + Number(i.rePurchaseCount))
        );
        const totalRegistrations = sum(data.map((i) => Number(i.newRegistrations)));
        return `${shortenString(
          ((Number(totalPurchase) / (Number(totalRegistrations) || 1)) * 100).toFixed(2).toString(),
          10,
          true
        )}%`;
      }, //Total Purchase Rate
    ];
  }, []);
  useEffect(() => {
    getLanguage();
  }, []);
  return (
    <>
      <div className="flex items-center gap-4">
        <SelectBox
          defaultValue={filtersDaily.languageCode}
          options={[
            { value: "all", label: "All" },
            ...languageManagementList.map((i) => ({
              label: i.value,
              value: (i as TLanguageManagementData).key || i.value,
            })),
          ]}
          onChange={(value) => {
            console.log("value", value);
            handleChangeDate(value.toString(), "languageCode");
          }}
          customClassName="text-[14px] w-[200px]"
          placeholder="Language"
        />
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
          columns={RE_OVERALL_COLUMNS}
          rows={
            Array.isArray(dailyList) && dailyList.length > 0
              ? dailyList.map((item, index) => ({ ...item, id: index.toString() }))
              : []
          }
          rowEndDecorator={renderTotal()}
          customClass="max-h-[70vh] !border-t-[1px] !border-l-[1px] !border-[#1717171a]"
          customClassTable="!border-separate !border-spacing-0 !border-0"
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

export default RefOverallDaily;
