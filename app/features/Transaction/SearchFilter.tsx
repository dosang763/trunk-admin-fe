import { useCallback, useMemo } from "react";
import moment from "moment";
import { removeEmptyElementFromObj } from "@/app/utils/utils";
import userAPI from "@/app/features/user/userAPI";
import { IPaymentHistoryFilterParams } from "./transactionSlice";
import { Input } from "@/app/components/bases/Input";
import SelectBox from "@/app/components/bases/SelectBox";
import SearchTerm from "@/app/components/commons/SearchTerm";
import { Button } from "@/app/components/bases/Button";
import { TDatePicker } from "@/app/components/UserActivityTrackingComponent";
import { platformOptions, productTypeOptions, purchaseTypeOptions } from "./helper";
import { PLATFORM, PRODUCT_TYPE, PURCHASE_TYPE } from "@/app/utils/enum";

interface ISearchFilter {
  filter: IPaymentHistoryFilterParams;
  onChangeFilters?: (filters: Partial<IPaymentHistoryFilterParams>) => void;
  onSearch?: () => void;
}

const SearchFilter = ({ filter, onChangeFilters, onSearch }: ISearchFilter) => {
  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: filter.toDate ? moment(filter.toDate).valueOf() : moment().valueOf(),
      maxDate: filter.toDate
        ? moment(filter.toDate).format("YYYY-MM-DD")
        : moment().format("YYYY-MM-DD"),
    };
  }, [filter]);
  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(filter.fromDate).valueOf(),
      minDate: moment(filter.fromDate).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [filter]);

  const fetchUserList = useCallback(async () => {
    try {
      const params = removeEmptyElementFromObj({
        search: filter.search,
        page: 1,
        limit: filter.size,

        // userType: filter.user === "all" ? "" : filter.user,
        // platform: filter.platform === "all" ? "" : filter.platform,
        // dateFieldFilter: filter.date_type === "all" ? "" : filter.date_type,
        dateFieldFilterStart: filter.fromDate,
        dateFieldFilterEnd: filter.toDate,
      });

      const res = await userAPI.getUserList({ ...params });
      return {
        total: Number(res.data.data.total),
        data: res.data.data.data.map((item) => {
          switch (filter.searchBy) {
            case "id":
              return item.email || null;
            // case "ref":
            //   return item.ref;
            // case "signUpIp":
            //   return item.signUpIp;
            // case "recentIp":
            //   return item.lastSignInDate || null;
            default:
              return null;
          }
        }),
        social: {} as any,
        // social: filter.searchBy === "id" && res.data.data.map((item) => item.social),
      };
    } catch {
      return null;
    }
  }, [filter]);

  const handleBlurInput = useCallback(
    (value: string | number, keyToChange: keyof IPaymentHistoryFilterParams) => {
      let datePicked = value;
      if (
        (keyToChange === "fromDate" || keyToChange === "toDate") &&
        moment(datePicked).valueOf() > moment().valueOf()
      ) {
        datePicked = moment().format("YYYY-MM-DD");
        onChangeFilters?.({ [keyToChange]: datePicked });
      }
      if (
        (keyToChange === "fromDate" &&
          (!filter.toDate || moment(datePicked).valueOf() > moment(filter.toDate).valueOf())) ||
        (keyToChange === "toDate" &&
          moment(datePicked).valueOf() < moment(filter.fromDate).valueOf())
      )
        onChangeFilters?.({
          fromDate: String(datePicked),
          toDate: String(datePicked),
        });
    },
    [filter]
  );

  return (
    <div className="flex flex-row flex-wrap items-center justify-between px-[15px] gap-5">
      <div className="flex flex-row flex-wrap items-center gap-4">
        <Input
          type="date"
          className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
          value={filter.fromDate}
          min={fromDatePicker.minDate}
          max={fromDatePicker.maxDate}
          onChange={(e) => onChangeFilters?.({ fromDate: e.target.value })}
          onBlur={(e) => {
            handleBlurInput(e.target.value, "fromDate");
          }}
          placeholder="From"
          required={true}
        />
        <Input
          type="date"
          className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
          value={filter.toDate}
          min={toDatePicker.minDate}
          max={toDatePicker.maxDate}
          onChange={(e) => onChangeFilters?.({ toDate: e.target.value })}
          onBlur={(e) => {
            handleBlurInput(e.target.value, "toDate");
          }}
          placeholder={filter.fromDate ? "" : "To"}
          required={true}
        />
        <SelectBox
          defaultValue={filter.purchaseType}
          options={purchaseTypeOptions}
          onChange={(value) => onChangeFilters?.({ purchaseType: value as PURCHASE_TYPE })}
          customClassName="text-[14px] w-auto"
          placeholder="Purchase Type"
        />
        <SelectBox
          defaultValue={filter.productType}
          options={productTypeOptions}
          onChange={(value) => onChangeFilters?.({ productType: value as PRODUCT_TYPE })}
          customClassName="text-[14px] w-auto"
          placeholder="Product Type"
        />
        <SelectBox
          defaultValue={filter.platform}
          options={platformOptions}
          onChange={(value) => onChangeFilters?.({ platform: value as PLATFORM })}
          customClassName="text-[14px] w-auto"
          placeholder="Platform"
        />
        {/* <SelectBox
          defaultValue={filter.paymentType}
          options={[]}
          onChange={(value) => onChangeFilters?.(value, "paymentType")}
          customClassName="text-[14px] w-auto"
        />
        <SelectBox
          defaultValue={filter.language}
          options={[]}
          onChange={(value) => onChangeFilters?.(value, "language")}
          customClassName="text-[14px] w-auto"
        />
        <SelectBox
          defaultValue={filter.language} //payment status
          options={[]}
          onChange={(value) => onChangeFilters?.(value, "language")}
          customClassName="text-[14px] w-auto"
        />
        <SelectBox
          defaultValue={filter.searchBy}
          options={[]}
          onChange={(value) => onChangeFilters?.(value, "searchBy")}
          customClassName="text-[14px] w-auto"
        /> */}
      </div>
      <div className="flex flex-row flex-wrap items-center gap-4">
        <SearchTerm
          handleChangeInput={(value) => onChangeFilters?.({ search: value })}
          filters={filter}
          callbackApi={fetchUserList}
          placeHolder={filter.searchBy.toUpperCase()}
          defaultValue={filter.search}
          handleEnterSearch={onSearch}
        />
        <Button className="btn btn-primary btn-md" onClick={onSearch}>
          Search
        </Button>
      </div>
    </div>
  );
};

export default SearchFilter;
