import { Button } from "@/app/components/bases/Button";
import { Input } from "@/app/components/bases/Input";
import SelectBox from "@/app/components/bases/SelectBox";
import SearchTerm from "@/app/components/commons/SearchTerm";
import { TDatePicker } from "@/app/components/UserActivityTrackingComponent";
import { useAppSelector } from "@/app/hooks/common";
import {
  PAYMENT_STATUS,
  PaymentMethod,
  PLATFORM,
  PRODUCT_TYPE,
  PURCHASE_TYPE,
  SEARCH_BY,
  SearchDateType,
} from "@/app/utils/enum";
import moment from "moment";
import { useCallback, useMemo } from "react";
import {
  datePaymentOptions,
  paymentStatusOptions,
  paymentTypeOptions,
  platformOptions,
  productTypeOptions,
  purchaseTypeOptions,
  searchByOptions,
} from "./helper";
import { IPaymentHistoryFilterParams } from "./transactionSlice";

interface ISearchFilter {
  filter: IPaymentHistoryFilterParams;
  onChangeFilters?: (filters: Partial<IPaymentHistoryFilterParams>) => void;
  onSearch?: () => void;
  onSearchQuery?: (text: string) => Promise<{
    total: number;
    data: Array<string | null>;
  } | null>;
  onRemoveEmail?: () => void;
}

const SearchFilter = ({
  filter,
  onChangeFilters,
  onSearch,
  onSearchQuery,
  onRemoveEmail,
}: ISearchFilter) => {
  const { languagesSupport } = useAppSelector((state) => state.menuManagement);
  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: filter.endDate ? moment(filter.endDate).valueOf() : moment().valueOf(),
      maxDate: filter.endDate
        ? moment(filter.endDate).format("YYYY-MM-DD")
        : moment().format("YYYY-MM-DD"),
    };
  }, [filter]);
  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(filter.startDate).valueOf(),
      minDate: moment(filter.startDate).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [filter]);

  const handleBlurInput = useCallback(
    (value: string | number, keyToChange: keyof IPaymentHistoryFilterParams) => {
      let datePicked = value;
      if (
        (keyToChange === "startDate" || keyToChange === "endDate") &&
        moment(datePicked).valueOf() > moment().valueOf()
      ) {
        datePicked = moment().format("YYYY-MM-DD");
        onChangeFilters?.({ [keyToChange]: datePicked });
      }
      if (
        (keyToChange === "startDate" &&
          (!filter.endDate || moment(datePicked).valueOf() > moment(filter.endDate).valueOf())) ||
        (keyToChange === "endDate" &&
          moment(datePicked).valueOf() < moment(filter.startDate).valueOf())
      )
        onChangeFilters?.({
          startDate: String(datePicked),
          endDate: String(datePicked),
        });
    },
    [filter]
  );

  return (
    <div className="flex flex-row flex-wrap items-end justify-between px-[15px] gap-5">
      <div className="flex flex-row flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1">
          <div>Date</div>
          <SelectBox
            defaultValue={filter.searchDateType}
            options={datePaymentOptions}
            onChange={(value) => onChangeFilters?.({ searchDateType: value as SearchDateType })}
            customClassName="text-[14px] w-auto"
            placeholder="Search Date Type"
          />
        </div>
        <Input
          type="date"
          className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
          value={filter.startDate}
          min={fromDatePicker.minDate}
          max={fromDatePicker.maxDate}
          onChange={(e) => onChangeFilters?.({ startDate: e.target.value })}
          onBlur={(e) => {
            handleBlurInput(e.target.value, "startDate");
          }}
          required={true}
        />
        <Input
          type="date"
          className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
          value={filter.endDate}
          min={toDatePicker.minDate}
          max={toDatePicker.maxDate}
          onChange={(e) => onChangeFilters?.({ endDate: e.target.value })}
          onBlur={(e) => {
            handleBlurInput(e.target.value, "endDate");
          }}
          required={true}
        />
        <div className="flex flex-col gap-1">
          <div>Purchase Type</div>
          <SelectBox
            defaultValue={filter.purchaseType}
            options={purchaseTypeOptions}
            onChange={(value) => onChangeFilters?.({ purchaseType: value as PURCHASE_TYPE })}
            customClassName="text-[14px] w-auto"
            placeholder="Purchase Type"
          />
        </div>
        <div className="flex flex-col gap-1">
          <div>Product Type</div>
          <SelectBox
            defaultValue={filter.productType}
            options={productTypeOptions}
            onChange={(value) => onChangeFilters?.({ productType: value as PRODUCT_TYPE })}
            customClassName="text-[14px] w-auto"
            placeholder="Product Type"
          />
        </div>
        <div className="flex flex-col gap-1">
          <div>Platform</div>
          <SelectBox
            defaultValue={filter.platform}
            options={platformOptions}
            onChange={(value) => onChangeFilters?.({ platform: value as PLATFORM })}
            customClassName="text-[14px] w-auto"
            placeholder="Platform"
          />
        </div>
        <div className="flex flex-col gap-1">
          <div>Payment Type</div>
          <SelectBox
            defaultValue={filter.paymentType}
            options={paymentTypeOptions}
            onChange={(value) => onChangeFilters?.({ paymentType: value as PaymentMethod })}
            customClassName="text-[14px] w-auto"
            placeholder="Payment Type"
          />
        </div>
        <div className="flex flex-col gap-1">
          <div>Language</div>
          <SelectBox
            defaultValue={filter.language}
            options={[
              { label: "All", value: "all" },
              ...languagesSupport.map((item) => ({ label: item.name, value: item.code })),
            ]}
            onChange={(value) => onChangeFilters?.({ language: value.toString() })}
            customClassName="text-[14px] min-w-[190px] w-auto"
            placeholder="Language"
          />
        </div>
        <div className="flex flex-col gap-1">
          <div>Status</div>
          <SelectBox
            defaultValue={filter.paymentStatus}
            options={paymentStatusOptions}
            onChange={(value) => onChangeFilters?.({ paymentStatus: value as PAYMENT_STATUS })}
            customClassName="text-[14px] w-auto"
            placeholder="Status"
          />
        </div>
        <SelectBox
          defaultValue={filter.searchBy}
          options={searchByOptions}
          onChange={(value) => onChangeFilters?.({ searchBy: value as SEARCH_BY })}
          customClassName="text-[14px] w-auto"
        />
      </div>
      <div className="flex flex-row flex-wrap items-end gap-4">
        <div>
          <SearchTerm
            handleChangeInput={(value) => {
              if (!value && onRemoveEmail) {
                onRemoveEmail();
              } else {
                onChangeFilters?.({ search: value });
              }
            }}
            filters={filter}
            callbackApi={onSearchQuery}
            placeHolder={filter.searchBy.toUpperCase()}
            defaultValue={filter.search}
            handleEnterSearch={onSearch}
          />
        </div>
        <Button className="btn btn-search btn-md w-[90px]" onClick={onSearch}>
          Search
        </Button>
      </div>
    </div>
  );
};

export default SearchFilter;
