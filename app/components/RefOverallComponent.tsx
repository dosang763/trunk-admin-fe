import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { DATEPICKER_FROM, DATEPICKER_TO, END_DATE, START_DATE } from "../constants/constant";
import useLanguage from "../features/admin/useLanguage";
import { refOverallActions, refOverallAsyncActions } from "../features/refOverall/refOverallSlice";
import { TRefList } from "../features/refOverall/type";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { formatIntBalance, formatPercentage, shortenString } from "../utils/format";
import { sum } from "../utils/utils";
import { Button } from "./bases/Button";
import SelectBox from "./bases/SelectBox";
import CustomTable, { CustomTableColumnDef } from "./commons/CustomTable";
import DatePicker from "./commons/DatePicker";
import SearchTerm from "./commons/SearchTerm";
import AdminReferralOverallComponent from "./AdminReferralOverallComponent";

const RefOverallComponent = () => {
  const dispatch = useAppDispatch();
  const { refList, filters, currentRef } = useAppSelector((state) => state.refOverall);
  const { getLanguage } = useLanguage();
  const { languagesSupport } = useAppSelector((state) => state.menuManagement);

  const [isSearching, setIsSearching] = useState(false);
  const router = useRouter();

  const handleClickSearch = useCallback(async () => {
    try {
      const params: any = {};

      if (filters.languageCode && filters.languageCode !== "") {
        params.languageCode = filters.languageCode;
      }
      if (filters.startDate && filters.startDate !== "") {
        params.startDate = filters.startDate;
      }
      if (filters.endDate && filters.endDate !== "") {
        params.endDate = filters.endDate;
      }

      if (filters.search && filters.search.trim() !== "") {
        params.search = filters.search.trim();
      }

      dispatch(refOverallAsyncActions.fetchRefOverall(params));
    } catch {
      return;
    }
  }, [filters, currentRef, dispatch]);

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

  // const generateDefaultBodyRow = useCallback((ref?: string) => {
  //   return {
  //     views: "0",
  //     DAU: "0",
  //     login: "0",
  //     walletCreation: "0",
  //     signUpCount: "0",
  //     ref: ref ? ref : "Total",
  //   };
  // }, []);

  const handleClickOnRef = useCallback(
    (ref: TRefList) => {
      dispatch(refOverallActions.setRef(ref.ref));
    },
    [dispatch]
  );

  // const fetchSuggestList = useCallback(
  //   async (text: string) => {
  //     try {
  //       const params: any = {};

        //       // Only pass the necessary parameters
  //       if (filters.languageCode && filters.languageCode !== "") {
  //         params.languageCode = filters.languageCode;
  //       }
  //       if (text) {
  //         params.ref = text;
  //       }
        //       // Only pass startDate and endDate when actually selected
  //       if (filters.startDate && filters.startDate !== "") {
  //         params.startDate = filters.startDate;
  //       }
  //       if (filters.endDate && filters.endDate !== "") {
  //         params.endDate = filters.endDate;
  //       }

  //       const res = await refOverallAPI.fetRefOverall(params);
  //       return {
  //         total: Array.isArray(res.data.data) ? res.data.data.length : 0,
  //         data: Array.isArray(res.data.data) ? res.data.data.map((item: any) => item.ref) : [],
  //       };
  //     } catch {
  //       return null;
  //     }
  //   },
  //   [filters]
  // );

  const handleGetData = useCallback(async () => {
    const params = {
      startDate: filters.startDate || "",
      endDate: filters.endDate || "",
      languageCode: filters.languageCode || "",
      ref: filters.search || "",
    };
    await dispatch(refOverallAsyncActions.fetchRefOverall(params));
    setIsSearching(false);
  }, [dispatch, filters]);

  // useEffect(() => {
  //   handleRenderBodyTable();
  // }, [refList, indexHovered]);

  const RE_OVERALL_COLUMNS: CustomTableColumnDef<TRefList>[] = [
    {
      field: "ref",
      headerName: "Ref",
      colSpan: 1,
      rowSpan: 2,
      lineRow: 1,
      bodyAlign: "center",
      isStickyHeader: true,
      classNameCell: "!min-w-[162px] !text-center",
      render: (rowItem) => {
        if (!rowItem.ref) return "";
        return (
          <div onClick={() => handleClickOnRef(rowItem)} className="cursor-pointer">
            {rowItem.ref}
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
      render: (rowItem: TRefList) => {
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
        return <>{formatPercentage(value)}%</>;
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
        return <>{formatPercentage(value)}%</>;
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
        return <>{formatPercentage(value)}%</>;
      },
    },
  ];

  const renderTotal = useCallback(() => {
    return [
      () => <div>Total</div>,
      (data: TRefList[]) => formatIntBalance(sum(...data.map((i) => i.viewCount))),
      // (data: TRefList[]) => formatIntBalance(sum(...data.map((i) => i.activeUsers))),
      () => "-",
      (data: TRefList[]) => formatIntBalance(sum(...data.map((i) => i.loginCount))),
      (data: TRefList[]) => formatIntBalance(sum(...data.map((i) => i.newRegistrations))),
      (data: TRefList[]) => {
        const totalViews = sum(...data.map((i) => i.viewCount));
        const totalRegistrations = sum(...data.map((i) => i.newRegistrations));
        const rate = (Number(totalRegistrations) / (Number(totalViews) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //Sign-up Rate
      (data: TRefList[]) => formatIntBalance(sum(...data.map((i) => i.deletedAccounts))),
      (data: TRefList[]) => formatIntBalance(sum(...data.map((i) => i.adultVerifiedCount))),
      (data: TRefList[]) => {
        const totalVerified = sum(...data.map((i) => i.adultVerifiedCount));
        const totalRegister = sum(...data.map((i) => i.newRegistrations));
        const rate = (Number(totalVerified) / (Number(totalRegister) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //Verification Rate
      (data: TRefList[]) => formatIntBalance(sum(...data.map((i) => i.firstPurchaseAttemptCount))),
      (data: TRefList[]) => formatIntBalance(sum(...data.map((i) => i.firstPurchaseCount))),
      (data: TRefList[]) => formatIntBalance(sum(...data.map((i) => i.firstPurchaseAmount)), 0),
      (data: TRefList[]) => {
        const totalFirstPurchase = sum(...data.map((i) => i.firstPurchaseCount));
        const totalRegistrations = sum(...data.map((i) => i.newRegistrations));
        const rate = (Number(totalFirstPurchase) / (Number(totalRegistrations) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //First Purchase Rate
      (data: TRefList[]) => formatIntBalance(sum(...data.map((i) => i.rePurchaseCount))),
      (data: TRefList[]) => formatIntBalance(sum(...data.map((i) => i.rePurchaseAmount)), 0),
      (data: TRefList[]) => {
        const totalRePurchase = sum(...data.map((i) => i.rePurchaseCount));
        const totalRegistrations = sum(...data.map((i) => i.newRegistrations));
        const rate = (Number(totalRePurchase) / (Number(totalRegistrations) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //Re-Purchase Rate
      (data: TRefList[]) => formatIntBalance(sum(...data.map((i) => i.totalPurchase))),
      (data: TRefList[]) => formatIntBalance(sum(...data.map((i) => i.totalPurchaseAmount)), 0),
      (data: TRefList[]) => {
        const totalPurchase = sum(...data.map((i) => i.totalPurchase));
        const totalRegistrations = sum(...data.map((i) => i.newRegistrations));
        const rate = (Number(totalPurchase) / (Number(totalRegistrations) || 1)) * 100;
        return `${formatPercentage(rate)}%`;
      }, //Total Purchase Rate
    ];
  }, []);

  useEffect(() => {
    handleGetData();
  }, [dispatch]);

  useEffect(() => {
    if (isSearching) {
      handleGetData();
    }
  }, [isSearching]);

  useEffect(() => {
    const { currentRef } = router.query;
    if (currentRef) {
      dispatch(refOverallActions.setRef(currentRef as string));
    }
  }, [router.query, dispatch]);

  useEffect(() => {
    getLanguage();
    const { currentRef } = router.query;
    if (!currentRef) {
      dispatch(refOverallActions.setRef(""));
    }
  }, []);

  useEffect(() => {
    return () => {
      dispatch(refOverallActions.resetState());
    };
  }, [dispatch]);

  return currentRef ? (
    <AdminReferralOverallComponent />
  ) : (
    <div className="h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90  h-[80px] flex items-center gap-[10px]">
        Referral Stats
      </div>

      <div className="flex flex-wrap items-center border-t gap-3 pt-5">
        <SelectBox
          defaultValue={filters.languageCode}
          options={[
            { label: "All", value: "all" },
            ...languagesSupport.map((item) => ({ label: item.name, value: item.code })),
          ]}
          onChange={(value) => handleChangeFilter(value.toString(), "languageCode")}
          customClassName="text-[14px] min-w-[200px] w-auto"
          placeholder="Language"
        />
        <DatePicker
          hasFromTo={true}
          hasArrow={true}
          handleChangeDate={handleChangeFilter as any}
          handleBlurDate={handleChangeFilter as any}
          from={filters.startDate}
          to={filters.endDate}
          customClass={"justify-start"}
          noValidateToCurrent={true}
          hadBothMonthAndDate={true}
          arrowForDate={true}
        />
        <SearchTerm
          handleChangeInput={(value) => {
            handleChangeFilter(value, "search");
            // dispatch(refOverallActions.setRef(""));
          }}
          placeHolder="REF"
          defaultValue={filters.search}
          // callbackApi={fetchSuggestList}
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
        <CustomTable
          columns={RE_OVERALL_COLUMNS}
          rows={
            Array.isArray(refList) && refList.length > 0
              ? refList.map((item, index) => ({ ...item, id: index }))
              : []
          }
          rowEndDecorator={renderTotal()}
          customClass="max-h-[70vh] !border-t-[1px] !border-l-[1px] !border-[#1717171a]"
          customClassTable="!border-separate !border-spacing-0 !border-0"
          hoverLineTable
          rowEndDecoratorClassName="first:text-center text-right"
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
    </div>
  );
};

export default RefOverallComponent;
