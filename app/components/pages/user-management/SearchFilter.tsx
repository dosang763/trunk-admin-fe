import { useAppDispatch } from "@/app/hooks/common";
import { Button } from "../../bases/Button";
import { Input } from "../../bases/Input";
import SelectBox from "../../bases/SelectBox";
import SearchTerm from "../../commons/SearchTerm";
import { listPlatform, listSearchBy, listTypeDate, listTypeUser } from "./helper";
import { TDatePicker } from "../../UserActivityTrackingComponent";
import { useCallback, useMemo } from "react";
import moment from "moment";
import { IMemberListFilterParams, userActions } from "@/app/features/user/userSlice";
import { removeEmptyElementFromObj } from "@/app/utils/utils";
import userAPI from "@/app/features/user/userAPI";

interface ISearchFilter {
  filter: IMemberListFilterParams;
  onChangeFilters?: (value: string | number, keyToChange: keyof IMemberListFilterParams) => void;
  onSearch?: () => void;
}

const SearchFilter = ({ filter, onChangeFilters, onSearch }: ISearchFilter) => {
  const dispatch = useAppDispatch();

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

        userType: filter.user === "all" ? "" : filter.user,
        platform: filter.platform === "all" ? "" : filter.platform,
        dateFieldFilter: filter.date_type === "all" ? "" : filter.date_type,
        dateFieldFilterStart: filter.fromDate,
        dateFieldFilterEnd: filter.toDate,
        inputFieldFilter: filter.searchBy,
      });

      const res = await userAPI.getUserList({ ...params });
      return {
        total: Number(res.data.data.total),
        data: res.data.data.data.map((item) => {
          switch (filter.searchBy) {
            case "id":
              return item.email || null;
            case "ref":
              return item.ref;
            case "signUpIp":
              return item.signUpIp;
            case "recentIp":
              return item.lastSignInDate || null;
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
    (value: string | number, keyToChange: keyof IMemberListFilterParams) => {
      let datePicked = value;
      if (
        (keyToChange === "fromDate" || keyToChange === "toDate") &&
        moment(datePicked).valueOf() > moment().valueOf()
      ) {
        datePicked = moment().format("YYYY-MM-DD");
        dispatch(
          userActions.setMemberListFilter({
            ...filter,
            [keyToChange]: datePicked,
          })
        );
      }
      if (
        (keyToChange === "fromDate" &&
          (!filter.toDate || moment(datePicked).valueOf() > moment(filter.toDate).valueOf())) ||
        (keyToChange === "toDate" &&
          moment(datePicked).valueOf() < moment(filter.fromDate).valueOf())
      )
        dispatch(
          userActions.setMemberListFilter({
            ...filter,
            fromDate: String(datePicked),
            toDate: String(datePicked),
          })
        );
    },
    [dispatch, filter]
  );

  return (
    <div className="flex flex-row flex-wrap items-end justify-between px-[15px] gap-5">
      <div className="flex flex-row flex-wrap items-end gap-4">
        <div className="flex flex-col gap-1">
          <div>User Type</div>
          <SelectBox
            defaultValue={filter.user}
            options={listTypeUser}
            onChange={(value) => onChangeFilters?.(value, "user")}
            customClassName="text-[14px] w-auto"
            placeholder="User Type"
          />
        </div>
        <div className="flex flex-col gap-1">
          <div>Platform</div>
          <SelectBox
            defaultValue={filter.platform}
            options={listPlatform}
            onChange={(value) => onChangeFilters?.(value, "platform")}
            customClassName="text-[14px] w-auto"
            placeholder="Platform"
          />
        </div>
        <div className="flex flex-col gap-1">
          <div>Access</div>
          <SelectBox
            defaultValue={filter.date_type}
            options={listTypeDate}
            onChange={(value) => onChangeFilters?.(value, "date_type")}
            customClassName="text-[14px] min-w-[170px] "
            placeholder="Access"
          />
        </div>
        <Input
          type="date"
          className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
          value={filter.fromDate}
          min={fromDatePicker.minDate}
          max={fromDatePicker.maxDate}
          onChange={(e) => onChangeFilters?.(e.target.value, "fromDate")}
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
          onChange={(e) => onChangeFilters?.(e.target.value, "toDate")}
          onBlur={(e) => {
            handleBlurInput(e.target.value, "toDate");
          }}
          placeholder={filter.fromDate ? "" : "To"}
          required={true}
        />
        <SelectBox
          defaultValue={filter.searchBy}
          options={listSearchBy}
          onChange={(value) => onChangeFilters?.(value, "searchBy")}
          customClassName="text-[14px] w-auto"
        />
      </div>
      <div className="flex flex-row flex-wrap items-center gap-4">
        <SearchTerm
          handleChangeInput={(value) => onChangeFilters?.(value, "search")}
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
