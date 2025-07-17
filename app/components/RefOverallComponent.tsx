import classNames from "classnames";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DATEPICKER_FROM, DATEPICKER_TO, END_DATE, START_DATE } from "../constants/constant";
import refOverallAPI, { TRefOverall } from "../features/refOverall/refOverallAPI";
import {
  refOverallActions,
  refOverallAsyncActions,
  TRefList,
} from "../features/refOverall/refOverallSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { formatIntBalance, shortenString } from "../utils/format";
import AdminReferralOverallComponent from "./AdminReferralOverallComponent";
import { Button } from "./bases/Button";
import CustomTable, { CustomTableColumnDef } from "./commons/CustomTable";
import DatePicker from "./commons/DatePicker";
import SearchTerm from "./commons/SearchTerm";

const RefOverallComponent = () => {
  const dispatch = useAppDispatch();
  const { refList, filters, currentRef } = useAppSelector((state) => state.refOverall);
  const [heightThSecondLine, setHeightTh] = useState(0);
  const [listBody, setListBody] = useState<any[]>([]);
  const [indexHovered, setIndexHovered] = useState<number>(-1);
  const [isSearching, setIsSearching] = useState(false);
  const router = useRouter();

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
          {
            value: "Detailed Information",
            columnSpan: 2,
            rowSpan: 2,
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

  const handleClickSearch = useCallback(() => {
    try {
      const params = { ...filters };
      dispatch(
        refOverallAsyncActions.fetchRefOverall({
          ...params,
        })
      );
    } catch {
      return;
    }
  }, [filters, dispatch]);

  const convertKeyToChange = useCallback((key: string) => {
    switch (key) {
      case DATEPICKER_FROM:
        return START_DATE;
      case DATEPICKER_TO:
        return END_DATE;
      default:
        return key;
    }
  }, []);

  const handleChangeFilter = useCallback(
    (value: string, keyToChange: string, isArrow?: boolean) => {
      const key = convertKeyToChange(keyToChange);
      dispatch(
        refOverallActions.setFilter({
          [key]: value,
        })
      );
      if (isArrow && key === END_DATE) {
        // handleClickSearch();
        setIsSearching(true);
      }
    },
    [dispatch, convertKeyToChange]
  );

  const generateDefaultBodyRow = useCallback((ref?: string) => {
    return {
      views: "0",
      DAU: "0",
      login: "0",
      walletCreation: "0",
      signUpCount: "0",
      ref: ref ? ref : "Total",
    };
  }, []);

  const calculateTotal = useCallback(() => {
    const total = generateDefaultBodyRow() as TRefOverall;
    // refList.forEach((ele, index) => {
    //   for (const props in ele) {
    //     if (props !== "ref") {
    //       total[props] = (+ele[props] + (index > 0 ? +total[props] : 0)).toString();
    //     }
    //   }
    // });
    return total;
  }, [refList, generateDefaultBodyRow]);

  const renderTd = useCallback(
    (ele: TRefOverall, text: string, index: number, addFloatNumber = false) => {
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
            ele.ref === "Total" && text === "-"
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

  const handleClickOnRef = useCallback(
    (ref: TRefList) => {
      dispatch(refOverallActions.setRef(ref.ref));
    },
    [dispatch]
  );

  const handleRenderBodyTable = useCallback(() => {
    const total = calculateTotal();
    const listBody = [...refList, total].map((ele) => {
      return {
        listTd: [
          {
            value: ele.ref === "Total" ? "Total" : ele.ref,
            render: (text: string, index: number) => {
              return (
                <td
                  key={index}
                  onClick={() => handleClickOnRef(ele)}
                  className={classNames(
                    "font-primary min-w-[80px] px-3 py-1 border border-solid border-[#1717171a] text-center border-t-0 border-l-0",
                    // ele.Date === "Total" && "sticky bottom-0 bg-[#fff] h-[33px] border-t-[1px]",
                    index === 0 && "sticky left-0 bg-[#fff] z-[1]",
                    ele.ref !== "Total" && "cursor-pointer"
                  )}
                >
                  {text as string}
                </td>
              );
            },
          },
          {
            value: ele && ele.views ? ele.views : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: ele && ele.DAU ? (ele.ref === "Total" ? "-" : ele.DAU) : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: ele && ele.login ? ele.login : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: ele && ele.walletCreation ? ele.walletCreation : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value: ele && ele.mission1 ? ele.mission1 : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value:
              ele && +ele.mission1 !== 0 && +ele.views !== 0
                ? ((+ele.mission1 / +ele.views) * 100).toFixed(2)
                : 0,
            render: (text: string, index: number) => {
              return (
                <td
                  key={index}
                  className={classNames(
                    "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-right border-t-0 border-l-0",
                    // ele.Date === "Total" && "sticky bottom-0 bg-[#fff] h-[33px] border-t-[1px]",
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
            value: ele && ele.mission2 ? ele.mission2 : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value:
              ele && +ele.mission2 !== 0 && +ele.mission1 !== 0
                ? ((+ele.mission2 / +ele.mission1) * 100).toFixed(2)
                : 0,
            render: (text: string, index: number) => {
              return (
                <td
                  key={index}
                  className={classNames(
                    "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-right border-t-0 border-l-0",
                    // ele.Date === "Total" && "sticky bottom-0 bg-[#fff] h-[33px] border-t-[1px]",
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
            value: ele && ele.mission3 ? ele.mission3 : 0,
            render: (text: string, index: number) => {
              return renderTd(ele, text, index);
            },
          },
          {
            value:
              ele && +ele.mission3 !== 0 && +ele.mission2 !== 0
                ? ((+ele.mission3 / +ele.mission2) * 100).toFixed(2)
                : 0,
            render: (text: string, index: number) => {
              return (
                <td
                  key={index}
                  className={classNames(
                    "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] text-right border-t-0 border-l-0",
                    // ele.Date === "Total" && "sticky bottom-0 bg-[#fff] h-[33px] border-t-[1px]",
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
            value: ele.ownerEmail ? (ele.ref === "Total" ? "-" : ele.ownerEmail) : "-",
            render: (text: string, index: number) => {
              return (
                <td
                  key={index}
                  className={classNames(
                    "font-primary min-w-[80px] px-1.5 py-1 border border-solid border-[#1717171a] border-t-0 border-l-0 cursor-pointer text-center",
                    // ele.Date === "Total" && "sticky bottom-0 bg-[#fff] h-[33px] border-t-[1px]",
                    index === 0 && "sticky left-0 bg-[#fff] z-[1]"
                  )}
                  onClick={() =>
                    router.push(
                      `/user-management/member-list/member-details?email=${ele.ref}&id=${ele?.ownerId}`
                    )
                  }
                  style={{
                    backgroundColor: index === indexHovered ? "#f5f5f5" : "",
                  }}
                  onMouseEnter={() => setIndexHovered(index)}
                  onMouseLeave={() => setIndexHovered(-1)}
                >
                  {text}
                </td>
              );
            },
          },
        ],
      };
    });
    setListBody(listBody as any[]);
  }, [refList, calculateTotal, indexHovered, renderTd, handleClickOnRef, router]);

  const fetchSuggestList = useCallback(async () => {
    try {
      const params = { ...filters };
      const res = await refOverallAPI.fetRefOverall(params);
      return {
        total: res.data.length,
        data: res.data.map((item) => {
          return item.ref;
        }),
      };
    } catch {
      return null;
    }
  }, [filters]);

  const handleGetData = useCallback(async () => {
    await dispatch(refOverallAsyncActions.fetchRefOverall({ ...filters }));
    setIsSearching(false);
  }, [dispatch, filters]);

  useEffect(() => {
    handleRenderBodyTable();
  }, [refList, indexHovered]);

  useEffect(() => {
    const heightTh = document.querySelector(".sign-ups-col")?.clientHeight;
    if (heightTh) {
      setHeightTh(heightTh + 1);
    }
  }, [refList]);

  useEffect(() => {
    handleGetData();
  }, [dispatch]);

  useEffect(() => {
    if (isSearching) {
      handleGetData();
    }
  }, [isSearching, filters]);

  useEffect(() => {
    const { currentRef } = router.query;
    if (currentRef) {
      dispatch(refOverallActions.setRef(currentRef as string));
    }
  }, [router.query, dispatch]);

  const RE_OVERALL_COLUMNS: CustomTableColumnDef<TRefList>[] = [
    {
      field: "ref",
      headerName: "Date",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Views",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "DAU",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Login",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Sign-ups",
      colSpan: 2,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Sign-ups",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Sign-up Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Account Deletions",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Adult Verification",
      colSpan: 2,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Verified",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Verification Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "First Purchase",
      colSpan: 4,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Purchase Attempt",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Purchase",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Amount",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Purchase Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Re-Purchase",
      colSpan: 3,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Purchase",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Amount",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Purchase Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Total Purchase",
      colSpan: 3,
      rowSpan: 1,
      lineRow: 1,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Purchase",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Amount",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
    {
      field: "ref",
      headerName: "Purchase Rate",
      colSpan: 1,
      rowSpan: 1,
      lineRow: 2,
      bodyAlign: "right",
    },
  ];

  return currentRef ? (
    <AdminReferralOverallComponent />
  ) : (
    <div className="grid grid-cols-none grid-rows-[80px_120px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Referral Stats
      </div>
      <div className="flex items-center border-t gap-3">
        <div>Select Month</div>
        <DatePicker
          hasFromTo={true}
          hasArrow={true}
          // handleChangeDate={handleChangeFilter}
          // handleBlurDate={handleChangeFilter}
          from={filters.startDate}
          to={filters.endDate}
          customClass={"justify-start"}
          noValidateToCurrent={true}
          hadBothMonthAndDate={true}
          arrowForDate={true}
        />
        <SearchTerm
          handleChangeInput={(value) => handleChangeFilter(value, "ref")}
          placeHolder="REF"
          defaultValue={filters.ref}
          callbackApi={fetchSuggestList}
          handleEnterSearch={handleClickSearch}
        />
        <Button
          onClick={handleClickSearch}
          className="btn-primary font-input px-3 py-[10px] rounded-lg ml-5"
        >
          Search
        </Button>
      </div>
      <div className="mt-5">
        <CustomTable columns={RE_OVERALL_COLUMNS} rows={[]} />
        {/* <CustomTable
          listHeader={listHeader}
          listBody={listBody}
          isStickyHeader={true}
          customClass="max-h-[70vh] !border-t-[1px] !border-l-[1px] !border-[#1717171a]"
          customClassTable="!border-separate !border-spacing-0 !border-0"
          hoverLineTable={true}
        /> */}
      </div>
    </div>
  );
};

export default RefOverallComponent;
