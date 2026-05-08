import { Input } from "@/app/components/bases/Input";
import { TDatePicker } from "@/app/components/UserActivityTrackingComponent";
import { useAppDispatch } from "@/app/hooks/common";
import moment from "moment";
import { useCallback, useMemo } from "react";
import { IDeleteAccountFilterParams } from "../deleteAccountSlice";
import { removeEmptyElementFromObj } from "@/app/utils/utils";
import userAPI from "@/app/features/user/userAPI";
import SearchTerm from "@/app/components/commons/SearchTerm";
import { Button } from "@/app/components/bases/Button";
import useUser from "@/app/features/user/useUser";

const SearchFilter = () => {
  const { memberListFilter, fetchUserList, updateMemberListFilter } = useUser();
  const dispatch = useAppDispatch();
  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: memberListFilter.toDate
        ? moment(memberListFilter.toDate).valueOf()
        : moment().valueOf(),
      maxDate: memberListFilter.toDate
        ? moment(memberListFilter.toDate).format("YYYY-MM-DD")
        : moment().format("YYYY-MM-DD"),
    };
  }, [memberListFilter]);

  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(memberListFilter.fromDate).valueOf(),
      minDate: moment(memberListFilter.fromDate).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [memberListFilter]);

  const handleChangeFilters = useCallback(
    (value: string | number, keyToChange: keyof IDeleteAccountFilterParams) => {
      if (
        (keyToChange === "fromDate" &&
          (memberListFilter.toDate === "" ||
            moment(value).valueOf() > moment(memberListFilter.toDate).valueOf())) ||
        (keyToChange === "toDate" &&
          moment(value).valueOf() < moment(memberListFilter.fromDate).valueOf())
      ) {
        updateMemberListFilter({
          fromDate: String(value),
          toDate: String(value),
        });
      } else {
        updateMemberListFilter({ [keyToChange]: value });
      }
    },
    [memberListFilter, dispatch, updateMemberListFilter]
  );

  const handleSearch = useCallback(() => {
    updateMemberListFilter({ page: 1 });
    fetchUserList({
      page: 1,
      dateFieldFilter: "deletedAt",
      userType: "deleted",
      inputFieldFilter: "id",
    });
  }, [fetchUserList, handleChangeFilters]);

  const fetchSuggestList = useCallback(
    async (text: string) => {
      try {
        const params = removeEmptyElementFromObj({
          page: 1,
          limit: 20,
          dateFieldFilter: "deletedAt",
          userType: "deleted",
          inputFieldFilter: "id",
          email: text,
        });

        const res = await userAPI.getUserList({ ...params });
        return {
          total: Number(res.data.data.total),
          data: res.data.data.data.map((item) => {
            switch (memberListFilter.searchBy) {
              case "id":
                return item.email || null;
              default:
                return null;
            }
          }),
          social: {} as any,
        };
      } catch {
        return null;
      }
    },
    [memberListFilter]
  );

  return (
    <div>
      <div className="flex flex-row items-center justify-between mb-4">
        <h3 className="font-bold text-[#171717]/90 w-full text-[18px] pl-[24px] underline">
          User List
        </h3>
      </div>
      <div className="flex gap-5 items-center px-[48px]">
        <Input
          className="input-border input-sm text-[14px] disabled:bg-transparent"
          defaultValue="Submitted Date"
          disabled
        />
        <Input
          type="date"
          className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
          value={memberListFilter.fromDate}
          min={fromDatePicker.minDate}
          max={fromDatePicker.maxDate}
          onChange={(e) => handleChangeFilters(e.target.value, "fromDate")}
          placeholder="From"
          required={true}
        />
        <Input
          type="date"
          className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
          value={memberListFilter.toDate}
          min={toDatePicker.minDate}
          max={toDatePicker.maxDate}
          onChange={(e) => handleChangeFilters(e.target.value, "toDate")}
          placeholder="To"
          required={true}
        />
        <SearchTerm
          handleChangeInput={(value) => updateMemberListFilter({ search: value })}
          placeHolder="ID"
          callbackApi={fetchSuggestList}
          handleEnterSearch={handleSearch}
        />
        <Button onClick={handleSearch} className="btn-primary font-input px-3 py-[10px] rounded-lg">
          Search
        </Button>
      </div>
      <div className="flex items-center px-[48px] mt-5 gap-8"></div>
    </div>
  );
};

export default SearchFilter;
