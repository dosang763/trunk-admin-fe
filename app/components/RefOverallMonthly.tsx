import classNames from "classnames";
import { useCallback, useEffect, useMemo, useState } from "react";
import { TDataRefOverallReturn, TRefOverall } from "../features/refOverall/refOverallAPI";
import { refOverallActions } from "../features/refOverall/refOverallSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { convertDateNumber, formatIntBalance, shortenString } from "../utils/format";
import { Button } from "./bases/Button";
import DatePicker from "./commons/DatePicker";

import CustomTable, { CustomTableColumnDef } from "./commons/CustomTable";
import moment from "moment";
import { TLanguageManagementData } from "../shared/types/adminLanguage.type";
import SelectBox from "./bases/SelectBox";
import useLanguage from "../features/admin/useLanguage";
import { sum } from "lodash";

const RefOverallMonthly = () => {
  const dispatch = useAppDispatch();
  const { filtersMonthly, monthlyList, filtersMonthlyAfterSearch, currentRef } = useAppSelector(
    (state) => state.refOverall
  );
  const [indexHovered, setIndexHovered] = useState<number>(-1);
  const { languageManagementList, getLanguage } = useLanguage();
  const [errorMsg] = useState<string>("");

  const [listBody, setListBody] = useState<any[]>([]);

  const [heightThSecondLine, setHeightTh] = useState(0);

  const getDataBaseOnDate = useCallback(() => {
    const cloneDateObj = { ...filtersMonthlyAfterSearch };
    let date = cloneDateObj.to;
    const arrDate = [];
    while (date !== cloneDateObj.from) {
      const [yearTo, monthTo] = date.split("-");
      date = `${+monthTo === 1 ? +yearTo - 1 : yearTo}-${convertDateNumber(
        +monthTo === 1 ? 12 : +monthTo - 1
      )}`;
      arrDate.push(date);
    }
    return arrDate;
  }, [filtersMonthlyAfterSearch]);

  const handleSearch = useCallback(() => {
    dispatch(refOverallActions.handleChangeStateSearch(true));
  }, [dispatch]);

  const handleChangeDate = useCallback(
    (value: string, key: string, isArrow?: boolean) => {
      dispatch(
        refOverallActions.handleChangeFilterMonthly({
          [key]: value,
        }) as any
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
    monthlyList.forEach((ele, index) => {
      for (const props in ele) {
        if (props !== "Date") {
          total[props] = (+ele[props] + (index > 0 ? +total[props] : 0)).toString();
        }
      }
    });
    return total;
  }, [monthlyList, generateDefaultBodyRow]);

  const renderTd = useCallback(
    (ele: TRefOverall, text: string, index: number, addFloatNumber = false) => {
      return (
        <td
          key={index}
          className={classNames(
            "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-right border-t-0 border-l-0",
            ele.Date === "Total" && "sticky bottom-0 bg-[#fff] border-t-[1px]",
            index === 0 && "sticky left-0 bg-[#fff] z-[1]"
          )}
          style={{
            backgroundColor: index === indexHovered ? "#f5f5f5" : "",
          }}
          onMouseEnter={() => setIndexHovered(index)}
          onMouseLeave={() => setIndexHovered(-1)}
        >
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

  const generateArrayDate = useCallback(() => {
    const arrDate = [...getDataBaseOnDate()];
    arrDate.unshift(filtersMonthlyAfterSearch.to);
    const newArr = Array(arrDate.length)
      .fill(generateDefaultBodyRow())
      .map((ele, index) => {
        return {
          ...ele,
          Date: arrDate[index],
        };
      });
    return newArr;
  }, [filtersMonthlyAfterSearch, getDataBaseOnDate, generateDefaultBodyRow]);

  // const handleRenderBodyTable = useCallback(() => {
  //   const total = calculateTotal();
  //   const newArrDate = generateArrayDate();

  //   const listBody = [...newArrDate, total].map((ele) => {
  //     const newEle =
  //       ele.Date === "Total"
  //         ? ele
  //         : monthlyList.find((e) => +e.Month === +moment(ele.Date).format("MM"));
  //     return {
  //       listTd: [
  //         {
  //           value: ele.Date === "Total" ? "Total" : moment(ele.Date).format("MMM-YYYY"),
  //           render: (text: string, index: number) => {
  //             return (
  //               <td
  //                 key={index}
  //                 className={classNames(
  //                   "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-center border-t-0 border-l-0",
  //                   ele.Date === "Total" && "sticky bottom-0 bg-[#fff] border-t-[1px]",
  //                   index === 0 && "sticky left-0 bg-[#fff] z-[1]"
  //                 )}
  //               >
  //                 {ele.Date === "Total" && (text as string) + " "}
  //                 {ele.Date !== "Total" && (
  //                   <Link
  //                     href={{
  //                       pathname: "/statistics/referral-stats",
  //                       query: {
  //                         month: moment(ele.Date).format("YYYY-MM"),
  //                         currentRef,
  //                       },
  //                     }}
  //                   >
  //                     <a className="text-[#006dff]" target="_blank">
  //                       {(text as string) + " "}
  //                     </a>
  //                   </Link>
  //                 )}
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
  // }, [monthlyList, calculateTotal, renderTd, indexHovered, generateArrayDate, currentRef]);

  // useEffect(() => {
  //   handleRenderBodyTable();
  // }, [monthlyList, indexHovered]);

  // useEffect(() => {
  //   const heightTh = document.querySelector(".sign-ups-col")?.clientHeight;
  //   if (heightTh) {
  //     setHeightTh(heightTh + 1);
  //   }
  // }, [monthlyList]);

  const RE_OVERALL_COLUMNS_MONTHLY: CustomTableColumnDef<TDataRefOverallReturn>[] = [
    {
      field: "month",
      headerName: "Date",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "center",
      isStickyHeader: true,
      classNameCell: "!min-w-[162px] !text-center",
      render: (rowItem) => {
        if (!rowItem.month) return "";
        return <div className="cursor-pointer">{moment(rowItem.month).format("MMM-YYYY")}</div>;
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
          defaultValue={filtersMonthly.languageCode}
          options={[
            { value: "all", label: "All" },
            ...languageManagementList.map((i) => ({
              label: i.value,
              value: (i as TLanguageManagementData).key || i.value,
            })),
          ]}
          onChange={(value) => {
            handleChangeDate(value.toString(), "languageCode");
          }}
          customClassName="text-[14px] w-[200px] "
          placeholder="Language"
        />
        <div>Select Month</div>
        <DatePicker
          hasFromTo={true}
          hasArrow={true}
          handleChangeDate={handleChangeDate}
          handleBlurDate={handleChangeDate}
          from={filtersMonthly.from}
          to={filtersMonthly.to}
          customClass={"justify-start"}
          onlyMonth={true}
          noValidateToCurrent={true}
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
          columns={RE_OVERALL_COLUMNS_MONTHLY}
          rows={
            Array.isArray(monthlyList) && monthlyList.length > 0
              ? monthlyList.map((item, index) => ({ ...item, id: index.toString() }))
              : []
          }
          rowEndDecorator={renderTotal()}
          customClass="max-h-[70vh] !border-t-[1px] !border-l-[1px] !border-[#1717171a]"
          customClassTable="!border-separate !border-spacing-0 !border-0"
        />
      </div>
    </>
  );
};

export default RefOverallMonthly;
