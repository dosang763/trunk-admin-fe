import { AuthorFilter } from "@/app/features/content/author/authorSlice";
import SelectBox from "../../bases/SelectBox";
import { paymentStatusOptions, searchOptions } from "./helper";
import { paymentFormatOptions } from "../comics-management/ComicsManagementComponent";
import { useMemo } from "react";
import moment from "moment";
import { Input } from "../../bases/Input";
import { Button } from "../../bases/Button";

type TDatePicker = {
  minValue: number;
  minDate: string;
  maxValue: number;
  maxDate: string;
};

interface SearchFilterProps {
  filter: AuthorFilter;
  onChangeFilters?: (key: keyof AuthorFilter, value: string | number) => void;
  onSearch?: () => void;
}
const SearchFilter = ({ filter: searchFilter, onChangeFilters, onSearch }: SearchFilterProps) => {
  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: moment(searchFilter.toTime).valueOf(),
      maxDate: moment(searchFilter.toTime).format("YYYY-MM-DD"),
    };
  }, [searchFilter]);

  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(searchFilter.fromTime).valueOf(),
      minDate: moment(searchFilter.fromTime).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [searchFilter]);

  return (
    <div className="flex w-[40%] flex-col justify-between">
      <div className="flex items-center gap-4">
        <div className="text-sm w-[100px] shrink-0">Filter</div>
        <div className="flex gap-2">
          <SelectBox
            defaultValue={searchFilter.paymentStatus}
            options={paymentStatusOptions}
            onChange={(value) => onChangeFilters?.("paymentStatus", value)}
            customClassName="text-[14px] !min-w-[220px]"
            placeholder="Status"
          />
          <SelectBox
            defaultValue={searchFilter.paymentFormat}
            options={paymentFormatOptions}
            onChange={(value) => onChangeFilters?.("paymentFormat", value)}
            customClassName="text-[14px] !min-w-[220px]"
            placeholder="Payment Format"
          />
        </div>
      </div>
      <div className="flex items-center gap-4 mt-4">
        <div className="text-sm w-[100px] shrink-0">Registered Date</div>
        <div className="flex gap-2">
          <Input
            type="date"
            className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[220px]"
            value={searchFilter.fromTime}
            min={fromDatePicker.minDate}
            max={fromDatePicker.maxDate}
            onChange={(e) => onChangeFilters?.("fromTime", e.target.value)}
          />
          <Input
            type="date"
            className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[220px]"
            value={searchFilter.toTime}
            min={toDatePicker.minDate}
            max={toDatePicker.maxDate}
            onChange={(e) => onChangeFilters?.("toTime", e.target.value)}
          />
        </div>
      </div>
      <div className="flex items-center gap-4 mt-4">
        <div className="text-sm w-[100px] shrink-0">Search</div>
        <div className="flex gap-2">
          <SelectBox
            defaultValue={searchFilter.searchBy}
            options={searchOptions}
            onChange={(value) => onChangeFilters?.("searchBy", value)}
            customClassName="text-[14px] !min-w-[220px]"
          />
          <Input
            className="input-sm input-border input-date text-[14px] min-w-[220px]"
            value={searchFilter.search}
            onChange={(e) => onChangeFilters?.("search", e.target.value)}
          />
          <Button className="btn btn-primary btn-md" onClick={onSearch}>
            Search
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SearchFilter;
