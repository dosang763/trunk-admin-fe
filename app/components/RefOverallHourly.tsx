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

const RefOverallHourly = () => {
  const dispatch = useAppDispatch();
  const { filtersHourly, hourlyList, currentRef, isSearching } = useAppSelector(
    (state) => state.refOverall
  );
  const { getLanguage } = useLanguage();
  const { languagesSupport } = useAppSelector((state) => state.menuManagement);
  const [searchInput, setSearchInput] = useState("");

  // Sync searchInput with currentRef when currentRef changes
  useEffect(() => {
    if (currentRef && currentRef !== searchInput) {
      setSearchInput(currentRef);
    }
  }, [currentRef]);

  const handleSearch = useCallback(() => {
    try {
      // Prepare search input
      const trimmedInput = searchInput.trim();
      const willUpdateRef = trimmedInput && trimmedInput !== currentRef;

      // If local input differs from currentRef, update it and rely on effect to fetch
      if (willUpdateRef) {
        dispatch(refOverallActions.setRef(trimmedInput));
        return; // avoid duplicate fetch; effect on currentRef will trigger once
      }

      const params: any = {};

      if (filtersHourly.languageCode && filtersHourly.languageCode !== "") {
        params.languageCode = filtersHourly.languageCode;
      }
      if (filtersHourly.from && filtersHourly.from !== "") {
        params.startDate = filtersHourly.from;
        params.endDate = filtersHourly.from;
      }
      // Attach absoluteSearch if any search value is present
      const searchValue = currentRef || trimmedInput;
      if (searchValue) {
        params.absoluteSearch = searchValue;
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
        if (rowItem.hour == null) return null;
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
          true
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
          true
        )}%`;
      }, //Re-Purchase Rate
      (data: TDataRefOverallReturn[]) => sum(data.map((i) => Number(i.totalPurchase))),
      (data: TDataRefOverallReturn[]) =>
        formatIntBalance(sum(data.map((i) => Number(i.totalPurchaseAmount))), 0),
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
    // Reuse unified search logic to keep parameter handling consistent
    handleSearch();
  }, [handleSearch]);

  useEffect(() => {
    getLanguage();
  }, []);

  // Auto search when currentRef changes (from URL or external source)
  useEffect(() => {
    if (currentRef) {
      handleGetData();
    }
  }, [currentRef, handleGetData]);

  const onChangeSearch = useCallback(
    (value: string) => {
      dispatch(refOverallActions.setRef(""));
      setSearchInput(value);
    },
    [dispatch]
  );

  // Removed unused effect that never invoked its async function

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
          noValidateToCurrent={true}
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
          columns={RE_OVERALL_COLUMNS_HOURLY}
          rows={
            Array.isArray(hourlyList) && hourlyList.length > 0
              ? [...hourlyList]
                  .sort((a, b) => (Number(b.hour) ?? 0) - (Number(a.hour) ?? 0))
                  .map((item, index) => ({ ...item, id: index.toString() }))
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

export default RefOverallHourly;
