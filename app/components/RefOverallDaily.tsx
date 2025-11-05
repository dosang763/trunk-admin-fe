import classNames from "classnames";
import { sum } from "lodash";
import moment from "moment";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DAILY } from "../constants/constant";
import useLanguage from "../features/admin/useLanguage";
import { TDataRefOverallReturn } from "../features/refOverall/refOverallAPI";
import { refOverallActions, refOverallAsyncActions } from "../features/refOverall/refOverallSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { formatIntBalance, shortenString } from "../utils/format";
import SelectBox from "./bases/SelectBox";
import CustomTable, { CustomTableColumnDef } from "./commons/CustomTable";
import DatePicker from "./commons/DatePicker";
import SearchTerm from "./commons/SearchTerm";
import { Button } from "./bases/Button";
import { HOURLY } from "@/app/constants/constant";

const RefOverallDaily = () => {
  const dispatch = useAppDispatch();
  const { filtersDaily, dailyList, filtersDailyAfterSearch, currentRef } = useAppSelector(
    (state) => state.refOverall
  );
  const [searchInput, setSearchInput] = useState("");
  const { getLanguage } = useLanguage();
  const { languagesSupport } = useAppSelector((state) => state.menuManagement);

  // Sync searchInput with currentRef when currentRef changes
  useEffect(() => {
    if (currentRef && currentRef !== searchInput) {
      setSearchInput(currentRef);
    }
  }, [currentRef]);

  const handleSearch = useCallback(() => {
    try {
      // Set the ref if search input is provided and different from currentRef
      if (searchInput.trim() && searchInput.trim() !== currentRef) {
        dispatch(refOverallActions.setRef(searchInput.trim()));
      }

      const params: any = {};

      if (filtersDaily.languageCode && filtersDaily.languageCode !== "") {
        params.languageCode = filtersDaily.languageCode;
      }
      if (filtersDaily.from && filtersDaily.from !== "") {
        params.startDate = filtersDailyAfterSearch.from;
      }
      if (filtersDaily.to && filtersDaily.to !== "") {
        params.endDate = filtersDaily.to;
      }
      // Use currentRef if it exists
      if (currentRef) {
        params.absoluteSearch = currentRef;
      }
      params.type = DAILY;

      dispatch(refOverallAsyncActions.fetchRefOverallDetail(params));
    } catch {
      return;
    }
  }, [filtersDaily, dispatch, searchInput, filtersDailyAfterSearch, currentRef]);

  const handleChangeDate = useCallback(
    (value: string, key: string, isArrow?: boolean) => {
      dispatch(
        refOverallActions.handleChangeFilterDaily({
          [key]: value,
        })
      );
      if (isArrow) {
        // handleSearch();
      }
    },
    [dispatch, handleSearch]
  );

  const handleChangeLanguage = useCallback(
    (languageCode: string) => {
      dispatch(
        refOverallActions.handleChangeFilterDaily({
          languageCode,
        })
      );
    },
    [dispatch]
  );

  const handleGetData = useCallback(async () => {
    const params = {
      startDate: filtersDaily.from || "",
      endDate: filtersDaily.to || "",
      languageCode: filtersDaily.languageCode || "",
      absoluteSearch: currentRef || "",
      type: DAILY as "Daily",
    };
    await dispatch(refOverallAsyncActions.fetchRefOverallDetail(params));
  }, [dispatch, filtersDaily, currentRef]);

  // Auto search when currentRef changes (from URL or external source)
  useEffect(() => {
    if (currentRef) {
      handleGetData();
    }
  }, [currentRef, handleGetData]);

  useEffect(() => {
    getLanguage();
  }, []);

  const onChangeSearch = useCallback(
    (value: string) => {
      dispatch(refOverallActions.setRef(""));
      setSearchInput(value);
    },
    [dispatch]
  );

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
            <div>{moment(rowItem.date as string).format("YYYY-MM-DD") + " "}</div>
            <Link
              href={{
                pathname: "/statistics/referral-stats",
                query: {
                  tab: HOURLY,
                  date: moment(rowItem.date).format("YYYY-MM-DD"),
                  currentRef: currentRef,
                },
              }}
            >
              {rowItem.date !== "Total" && (
                <a
                  className={classNames(
                    "text-[#000]",
                    moment(rowItem.date).format("ddd") === "Sat" && "!text-[#006dff]",
                    moment(rowItem.date).format("ddd") === "Sun" && "!text-[#DC413A]"
                  )}
                  target="_blank"
                >
                  ({moment(rowItem.date).format("ddd")})
                </a>
              )}
            </Link>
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
  const completeDailyList = useMemo(() => {
    const fromDate = filtersDailyAfterSearch?.from || filtersDaily.from;
    const toDate = filtersDailyAfterSearch?.to || filtersDaily.to;

    if (!fromDate || !toDate) {
      return Array.isArray(dailyList) ? dailyList : [];
    }

    const dateMap = new Map(
      (dailyList || []).map((item) => [moment(item.date).format("YYYY-MM-DD"), item])
    );
    const allDates: TDataRefOverallReturn[] = [];
    const currentDate = moment(fromDate);

    while (currentDate.isSameOrBefore(moment(toDate), "day")) {
      const dateKey = currentDate.format("YYYY-MM-DD");
      allDates.push(
        dateMap.get(dateKey) || {
          ref: currentRef || "",
          hour: 0,
          activeUsers: "0",
          newRegistrations: "0",
          deletedAccounts: "0",
          adultVerifiedCount: "0",
          firstPurchaseCount: "0",
          firstPurchaseAttemptCount: "0",
          firstPurchaseAmount: "0",
          rePurchaseCount: "0",
          rePurchaseAttemptCount: "0",
          rePurchaseAmount: "0",
          viewCount: "0",
          loginCount: "0",
          totalPurchase: "0",
          totalPurchaseAmount: "0",
          date: dateKey,
          month: "",
        }
      );
      currentDate.add(1, "day");
    }

    return allDates.reverse();
  }, [dailyList, filtersDaily.from, filtersDaily.to, filtersDailyAfterSearch?.from, filtersDailyAfterSearch?.to, currentRef]);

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

  return (
    <>
      <div className="flex items-center gap-4">
        <SelectBox
          defaultValue={filtersDaily.languageCode}
          options={[
            { label: "All", value: "all" },
            ...languagesSupport.map((item) => ({ label: item.name, value: item.code })),
          ]}
          onChange={(value) => {
            handleChangeLanguage(value.toString());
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
        <SearchTerm
          handleChangeInput={onChangeSearch}
          placeHolder="Search..."
          defaultValue={searchInput}
          handleEnterSearch={handleSearch}
        />
        <Button onClick={handleSearch} className="btn-primary font-input px-3 py-[10px] rounded-lg">
          Search
        </Button>
      </div>
      <div className="mt-5">
        <CustomTable
          columns={RE_OVERALL_COLUMNS}
          rows={
            completeDailyList.length > 0
              ? completeDailyList.map((item, index) => ({ ...item, id: index.toString() }))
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

export default RefOverallDaily;
