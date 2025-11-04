import classNames from "classnames";
import { useCallback, useEffect, useState } from "react";
import { TDataRefOverallReturn, TRefOverall } from "../features/refOverall/refOverallAPI";
import { refOverallActions, refOverallAsyncActions } from "../features/refOverall/refOverallSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { formatIntBalance, shortenString } from "../utils/format";
import { Button } from "./bases/Button";
// import CustomTable from "./commons/CustomTable";
import { sum } from "lodash";
import { HOURLY } from "../constants/constant";
import useLanguage from "../features/admin/useLanguage";
import SelectBox from "./bases/SelectBox";
import CustomTable, { CustomTableColumnDef } from "./commons/CustomTable";
import DatePicker from "./commons/DatePicker";
import SearchTerm from "./commons/SearchTerm";
import router from "next/router";
import dayjs from "dayjs";

const RefOverallHourly = () => {
  const dispatch = useAppDispatch();
  const { filtersHourly, hourlyList, currentRef } = useAppSelector((state) => state.refOverall);
  const { getLanguage } = useLanguage();
  const { languagesSupport } = useAppSelector((state) => state.menuManagement);
  const [indexHovered, setIndexHovered] = useState<number>(-1);
  const [searchInput, setSearchInput] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  // Sync searchInput with currentRef when currentRef changes
  useEffect(() => {
    if (currentRef && currentRef !== searchInput) {
      setSearchInput(currentRef);
    }
  }, [currentRef]);

  const handleSearch = useCallback(() => {
    try {
      // Prioritize currentRef if it exists, otherwise use searchInput
      const searchValue = currentRef || searchInput.trim();

      // Set the ref if search input is provided and different from currentRef
      if (searchInput.trim() && searchInput.trim() !== currentRef) {
        dispatch(refOverallActions.setRef(searchInput.trim()));
      }

      const params: any = {};

      if (filtersHourly.languageCode && filtersHourly.languageCode !== "") {
        params.languageCode = filtersHourly.languageCode;
      }
      if (filtersHourly.from && filtersHourly.from !== "") {
        params.startDate = filtersHourly.from;
        params.endDate = filtersHourly.from;
      }
      // Use currentRef if it exists, otherwise use searchValue
      if (currentRef) {
        params.search = currentRef;
      } else if (searchValue) {
        params.search = searchValue;
      }
      params.type = HOURLY;

      dispatch(refOverallAsyncActions.fetchRefOverallDetail(params));
    } catch {
      return;
    }
  }, [filtersHourly, dispatch, searchInput, currentRef]);

  const handleChangeDate = useCallback(
    (value: string, key: string, isArrow?: boolean) => {
      if (key === "from") {
        dispatch(
          refOverallActions.handleChangeFilterHourly({
            from: value,
            to: value,
          })
        );
      } else {
        dispatch(
          refOverallActions.handleChangeFilterHourly({
            [key]: value,
          })
        );
      }
      if (isArrow) {
        handleSearch();
        // setIsSearching(true);
      }
    },
    [dispatch, handleSearch]
  );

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
            index === 0 && "sticky left-0 bg-[#fff] z-[1]"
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
    [indexHovered]
  );

  // const handleRenderBodyTable = useCallback(() => {
  //   const total = calculateTotal();
  //   const listBody = [...Array(24).fill(0), total].map((ele, index) => {
  //     const indexReverse: number = 23 - index;
  //     const newEle: any =
  //       ele.Date === "Total"
  //         ? ele
  //         : hourlyList.find((e) => +moment(e.createdAtUnique).format("HH") === indexReverse);
  //     return {
  //       listTd: [
  //         {
  //           value:
  //             ele.Date === "Total"
  //               ? "Total"
  //               : `${indexReverse < 10 ? "0" : ""}${indexReverse}~${
  //                   indexReverse + 1 < 10 ? "0" : ""
  //                 }${indexReverse + 1}`,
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
  //                 {(text as string) + " "}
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
  // }, [hourlyList, calculateTotal, indexHovered, renderTd]);

  // useEffect(() => {
  //   handleRenderBodyTable();
  // }, [hourlyList, indexHovered]);

  // useEffect(() => {
  //   const heightTh = document.querySelector(".sign-ups-col")?.clientHeight;
  //   if (heightTh) {
  //     setHeightTh(heightTh + 1);
  //   }
  // }, [hourlyList]);

  const RE_OVERALL_COLUMNS_HOURLY: CustomTableColumnDef<TDataRefOverallReturn>[] = [
    {
      field: "hour",
      headerName: "Time",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "center",
      isStickyHeader: true,
      classNameCell: "!min-w-[162px] !text-center",
      render(rowItem) {
        return <>{`${rowItem.hour}~${rowItem.hour + 1}`}</>;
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

  const handleGetData = useCallback(async () => {
    const params: any = {
      startDate: filtersHourly.from || "",
      endDate: filtersHourly.from || filtersHourly.to || "",
      languageCode: filtersHourly.languageCode || "",
      search: currentRef || "",
      type: HOURLY as "Hourly",
    };
    // For hourly, startDate and endDate should be the same (same day)
    if (filtersHourly.from && filtersHourly.from !== "") {
      params.startDate = filtersHourly.from;
      params.endDate = filtersHourly.from;
    }
    await dispatch(refOverallAsyncActions.fetchRefOverallDetail(params));
    setIsSearching(false);
  }, [dispatch, filtersHourly, currentRef]);

  useEffect(() => {
    getLanguage();
  }, []);

  useEffect(() => {
    handleGetData();
  }, [dispatch]);

  useEffect(() => {
    if (isSearching) {
      handleGetData();
    }
  }, [isSearching]);

  // Auto search when currentRef changes (from URL or external source)
  useEffect(() => {
    if (currentRef) {
      handleGetData();
    }
  }, [currentRef, handleGetData]);

  useEffect(() => {
    async () => {
      const currentDate = dayjs().format("YYYY-MM-DD");
      const dateFromQuery = (router.query.date as string) || currentDate;
      const params: any = {
        startDate: dateFromQuery,
        endDate: dateFromQuery,
        languageCode: filtersHourly.languageCode || "",
        search: currentRef || "",
        type: HOURLY as "Hourly",
      };
      await dispatch(refOverallAsyncActions.fetchRefOverallDetail(params));
    };
  }, [router.query.date, dispatch, filtersHourly, currentRef]);

  return (
    <>
      <div className="flex items-center gap-4">
        <SelectBox
          defaultValue={filtersHourly.languageCode}
          options={[
            { label: "All", value: "all" },
            ...languagesSupport.map((item) => ({ label: item.name, value: item.code })),
          ]}
          onChange={(value) => {
            handleChangeDate(value.toString(), "languageCode");
          }}
          customClassName="text-[14px] w-[200px] "
          placeholder="Language"
        />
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
        <SearchTerm
          handleChangeInput={setSearchInput}
          placeHolder="Search..."
          defaultValue={searchInput}
          handleEnterSearch={handleSearch}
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
          columns={RE_OVERALL_COLUMNS_HOURLY}
          rows={
            Array.isArray(hourlyList) && hourlyList.length > 0
              ? hourlyList.map((item, index) => ({ ...item, id: index.toString() }))
              : []
          }
          rowEndDecorator={renderTotal()}
          rowEndDecoratorClassName="first:text-center text-right"
          customClass="max-h-[70vh] !border-t-[1px] !border-l-[1px] !border-[#1717171a]"
          customClassTable="!border-separate !border-spacing-0 !border-0"
          hoverLineTable
        />
      </div>
    </>
  );
};

export default RefOverallHourly;
