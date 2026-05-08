import { TClassificationItem } from "@/app/features/content/comic/comicType";
import { useAppSelector } from "@/app/hooks/common";
import useDebounce from "@/app/hooks/useDebounce";
import moment from "moment";
import { useEffect, useMemo, useState } from "react";
import { ComicFilter } from "../../../features/content/comic/comicSlice";
import { Button } from "../../bases/Button";
import { Input } from "../../bases/Input";
import SelectBox from "../../bases/SelectBox";
import {
  adultImageTypeOptions,
  adultOptions,
  dateOptions,
  searchOptions,
  statusOptions,
} from "./helper";
import { TDatePicker } from "./type";

interface ISearchFilter {
  filter: ComicFilter;
  classifications: TClassificationItem[];
  onChangeFilters?: (value: string | number, keyToChange: keyof ComicFilter) => void;
  onSearch?: () => void;
}

const SearchFilter = ({ filter, classifications, onChangeFilters, onSearch }: ISearchFilter) => {
  const { genres } = useAppSelector((state) => state.genre);
  const { languagesSupport } = useAppSelector((state) => state.menuManagement);
  const { settingContentDate } = useAppSelector((state) => state.accessOnOffSetting);

  // Local state for search input to avoid dispatching on every keystroke
  const [searchText, setSearchText] = useState<string>(filter.search || "");
  const debouncedSearch = useDebounce(searchText, 400);

  // Sync local state when external filter.search changes (e.g., from router query)
  useEffect(() => {
    setSearchText(filter.search || "");
  }, [filter.search]);

  // Dispatch search value only after debounce
  useEffect(() => {
    if (debouncedSearch !== filter.search) {
      onChangeFilters?.(debouncedSearch, "search");
    }
  }, [debouncedSearch]);

  const genreOptions = useMemo(() => {
    return [
      { label: "Genre", value: 0 },
      ...genres.map((genre) => ({
        label: genre.name,
        value: genre.id,
      })),
    ];
  }, [genres]);

  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: filter.toTime ? moment(filter.toTime).valueOf() : moment().valueOf(),
      maxDate: filter.toTime
        ? moment(filter.toTime).format("YYYY-MM-DD")
        : moment().format("YYYY-MM-DD"),
    };
  }, [filter]);

  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(filter.fromTime).valueOf(),
      minDate: moment(filter.fromTime).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [filter]);

  return (
    <div className="flex w-2/3 flex-col justify-between">
      <div className="flex items-center gap-4">
        <div className="text-sm w-1/12">Filter</div>
        <div className="flex gap-2">
          <SelectBox
            defaultValue={filter.language}
            options={[
              { label: "All", value: 0 },
              ...languagesSupport.map((item) => ({ label: item.name, value: item.code })),
            ]}
            onChange={(value) => onChangeFilters?.(value, "language")}
            customClassName="text-[14px] min-w-[190px] w-auto"
            placeholder="Language"
          />

          <SelectBox
            defaultValue={Number(filter.isAdult) || ""}
            options={adultOptions}
            onChange={(value) => onChangeFilters?.(value, "isAdult")}
            customClassName="text-[14px] w-[200px]"
            placeholder="Adult / Non-adult"
          />
          {filter.isAdult !== 3 && (
            <SelectBox
              defaultValue={filter.adultImageType || ""}
              options={adultImageTypeOptions}
              onChange={(value) => onChangeFilters?.(value, "adultImageType")}
              customClassName="text-[14px] w-[200px]"
              placeholder="Adult Type"
            />
          )}

          <SelectBox
            defaultValue={filter.status}
            options={statusOptions}
            onChange={(value) => onChangeFilters?.(value, "status")}
            customClassName="text-[14px] w-[200px]"
            placeholder="Status"
          />
          <SelectBox
            defaultValue={filter.genre}
            options={genreOptions}
            onChange={(value) => onChangeFilters?.(value, "genre")}
            customClassName="text-[14px] w-[200px]"
            placeholder="Genre"
          />
          <SelectBox
            defaultValue={filter.classification}
            options={classifications.map((classification: TClassificationItem) => ({
              label: classification.value,
              value: classification.id,
            }))}
            onChange={(value) => onChangeFilters?.(value, "classification")}
            customClassName="text-[14px] w-[200px]"
            placeholder="Classification"
          />
          <SelectBox
            defaultValue={filter.dateId}
            options={settingContentDate.map((item) => ({ label: item.value, value: item.id }))}
            onChange={(value) => onChangeFilters?.(value, "dateId")}
            customClassName="text-[14px] w-[200px]"
            placeholder="Day"
          />
          {/* <SelectBox
            defaultValue={filter.authorPaymentFormat}
            options={paymentFormatOptions}
            onChange={(value) => onChangeFilters?.(value, "authorPaymentFormat")}
            customClassName="text-[14px] w-[200px]"
            placeholder="Author Payment Format"
          /> */}
        </div>
      </div>
      <div className="flex items-center gap-4 mt-4">
        <div className="text-sm w-1/12">Date</div>
        <div className="flex gap-2">
          <SelectBox
            defaultValue={filter.searchByDate}
            options={dateOptions}
            onChange={(value) => onChangeFilters?.(value, "searchByDate")}
            customClassName="text-[14px] w-[200px]"
            placeholder="Date"
          />
          <Input
            type="date"
            className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[200px]"
            value={filter.fromTime}
            min={fromDatePicker.minDate}
            max={fromDatePicker.maxDate}
            onChange={(e) => onChangeFilters?.(e.target.value, "fromTime")}
            // onBlur={(e) => handleBlurInput(e.target.value, "fromTime")}
          />
          <Input
            type="date"
            className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[200px]"
            value={filter.toTime}
            min={toDatePicker.minDate}
            // max={toDatePicker.maxDate}
            onChange={(e) => onChangeFilters?.(e.target.value, "toTime")}
            // onBlur={(e) => handleBlurInput(e.target.value, "fromTime")}
          />
        </div>
      </div>
      <div className="flex items-center gap-4 mt-4">
        <div className="text-sm w-1/12">Search</div>
        <div className="flex gap-2">
          <SelectBox
            defaultValue={filter.searchBy}
            options={searchOptions}
            onChange={(value) => onChangeFilters?.(value, "searchBy")}
            customClassName="text-[14px] !min-w-[200px]"
          />
          <Input
            className="input-sm input-border input-date text-[14px] min-w-[200px]"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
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
