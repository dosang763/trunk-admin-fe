import { useCallback, useEffect, useState } from "react";
import { TDataRefOverallReturn } from "../features/refOverall/refOverallAPI";
import { refOverallActions, refOverallAsyncActions } from "../features/refOverall/refOverallSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { formatIntBalance, shortenString } from "../utils/format";
import { Button } from "./bases/Button";
import DatePicker from "./commons/DatePicker";

import { sum } from "lodash";
import moment from "moment";
import { MONTHLY } from "../constants/constant";
import useLanguage from "../features/admin/useLanguage";
import SelectBox from "./bases/SelectBox";
import CustomTable, { CustomTableColumnDef } from "./commons/CustomTable";
import SearchTerm from "./commons/SearchTerm";
const RefOverallMonthly = () => {
  const dispatch = useAppDispatch();
  const { filtersMonthly, monthlyList, filtersMonthlyAfterSearch, currentRef, isSearching } =
    useAppSelector((state) => state.refOverall);
  const [searchInput, setSearchInput] = useState("");
  const { getLanguage } = useLanguage();
  const { languagesSupport } = useAppSelector((state) => state.menuManagement);

  useEffect(() => {
    if (currentRef && currentRef !== searchInput) {
      setSearchInput(currentRef);
    }
  }, [currentRef]);

  const handleSearch = useCallback(() => {
    try {
      const searchValue = searchInput.trim();

      // Set the ref if search input is provided
      if (searchValue) {
        dispatch(refOverallActions.setRef(searchValue));
      }

      const params: any = {};

      if (filtersMonthly.languageCode && filtersMonthly.languageCode !== "") {
        params.languageCode = filtersMonthly.languageCode;
      }
      if (filtersMonthly.from && filtersMonthly.from !== "") {
        params.startDate = filtersMonthly.from;
      }
      if (filtersMonthly.to && filtersMonthly.to !== "") {
        params.endDate = filtersMonthly.to;
      }
      // Use searchValue directly instead of relying on currentRef state
      if (currentRef) {
        params.absoluteSearch = currentRef;
      }
      params.type = MONTHLY;

      dispatch(refOverallAsyncActions.fetchRefOverallDetail(params));
    } catch {
      return;
    }
  }, [filtersMonthly, dispatch, searchInput]);

  const handleChangeDate = useCallback(
    (value: string, key: string, isArrow?: boolean) => {
      dispatch(
        refOverallActions.handleChangeFilterMonthly({
          [key]: value,
        }) as any,
      );
    },
    [dispatch, handleSearch],
  );

  const handleGetData = useCallback(async () => {
    const params: any = {
      startDate: filtersMonthly.from || "",
      endDate: filtersMonthly.to || "",
      absoluteSearch: currentRef || "",
      type: MONTHLY as "Monthly",
    };
    if (filtersMonthly.languageCode) {
      params.languageCode = filtersMonthly.languageCode;
    }
    await dispatch(refOverallAsyncActions.fetchRefOverallDetail(params));
  }, [dispatch, filtersMonthly, currentRef]);

  useEffect(() => {
    handleGetData();
  }, [dispatch, filtersMonthly]);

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
      field: "monthlyActiveUsers",
      headerName: "MAU",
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
        return <>{formatIntBalance(value, 0)}</>;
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
        return <>{formatIntBalance(value, 0)}</>;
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
        return <>{formatIntBalance(value, 0)}</>;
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
      // (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.activeUsers))),
      () => "-",
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.loginCount))),
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.newRegistrations))),
      (data: TDataRefOverallReturn[]) => {
        const totalViews = sum(data.map((i) => Number(i.viewCount)));
        const totalRegistrations = sum(data.map((i) => Number(i.newRegistrations)));
        return `${shortenString(
          ((Number(totalRegistrations) / (Number(totalViews) || 1)) * 100).toFixed(2).toString(),
          10,
          true,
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
          true,
        )}%`;
      }, //Verification Rate
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.firstPurchaseAttemptCount))),
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.firstPurchaseCount))),
      (data: TDataRefOverallReturn[]) =>
        formatIntBalance(sum(data.map((i) => Number(i.firstPurchaseAmount))), 0),
      (data: TDataRefOverallReturn[]) => {
        const totalFirstPurchase = sum(data.map((i) => Number(i.firstPurchaseCount)));
        const totalRegistrations = sum(data.map((i) => Number(i.newRegistrations)));
        return `${shortenString(
          ((Number(totalFirstPurchase) / (Number(totalRegistrations) || 1)) * 100)
            .toFixed(2)
            .toString(),
          10,
          true,
        )}%`;
      }, //First Purchase Rate
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.rePurchaseCount))),
      (data: TDataRefOverallReturn[]) =>
        formatIntBalance(sum(data.map((i) => Number(i.rePurchaseAmount))), 0),
      (data: TDataRefOverallReturn[]) => {
        const totalRePurchase = sum(data.map((i) => Number(i.rePurchaseCount)));
        const totalRegistrations = sum(data.map((i) => Number(i.newRegistrations)));
        return `${shortenString(
          ((Number(totalRePurchase) / (Number(totalRegistrations) || 1)) * 100)
            .toFixed(2)
            .toString(),
          10,
          true,
        )}%`;
      }, //Re-Purchase Rate
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.totalPurchase))),
      (data: TDataRefOverallReturn[]) =>
        formatIntBalance(sum(data.map((i) => Number(i.totalPurchaseAmount))), 0),
      (data: TDataRefOverallReturn[]) => {
        const totalPurchase = sum(
          data.map((i) => Number(i.firstPurchaseCount) + Number(i.rePurchaseCount)),
        );
        const totalRegistrations = sum(data.map((i) => Number(i.newRegistrations)));
        return `${shortenString(
          ((Number(totalPurchase) / (Number(totalRegistrations) || 1)) * 100).toFixed(2).toString(),
          10,
          true,
        )}%`;
      }, //Total Purchase Rate
    ];
  }, []);

  useEffect(() => {
    getLanguage();
  }, []);

  const onChangeSearch = useCallback(
    (value: string) => {
      dispatch(refOverallActions.setRef(""));
      setSearchInput(value);
    },
    [dispatch],
  );
  console.log("filtersMonthly", filtersMonthly);

  return (
    <>
      <div className="flex items-center gap-4">
        <SelectBox
          defaultValue={filtersMonthly.languageCode}
          options={[
            { label: "All", value: "all" },
            ...languagesSupport.map((item) => ({ label: item.name, value: item.code })),
          ]}
          onChange={(value) => {
            handleChangeDate(value === "all" ? "" : value.toString(), "languageCode");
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
        <SearchTerm
          handleChangeInput={onChangeSearch}
          placeHolder="REF"
          defaultValue={searchInput}
          handleEnterSearch={handleSearch}
        />
        <Button onClick={handleSearch} className="btn-primary font-input px-3 py-[10px] rounded-lg">
          Search
        </Button>
      </div>
      <div className="mt-5">
        <CustomTable
          columns={RE_OVERALL_COLUMNS_MONTHLY}
          rows={
            Array.isArray(monthlyList) && monthlyList.length > 0
              ? monthlyList.map((item, index) => ({ ...item, id: index.toString() }))
              : []
          }
          loading={isSearching}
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

export default RefOverallMonthly;
