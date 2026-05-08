import moment from "moment";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  IListUnverifiedMembers,
  IUnverifiedMembersFilter,
  unverifiedMembersActions,
  unverifiedMembersAsyncActions,
} from "../features/unverifiedMembers/unverifiedMembersSlice";
import userAPI from "../features/user/userAPI";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { removeEmptyElementFromObj } from "../utils/utils";
import { TDatePicker } from "./UserActivityTrackingComponent";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import Tooltip from "./bases/Tooltip";
import SearchTerm from "./commons/SearchTerm";
import Table, { IColumn } from "./commons/Table";

const listSearchBy = [
  { label: "User ID", value: "id" },
  { label: "REF", value: "pid" },
  { label: "IP Used for Sign-up", value: "ip" },
];

const UnverifiedMembersComponent = () => {
  const dispatch = useAppDispatch();
  const { listUnverifiedMembers, filters } = useAppSelector((state) => state.unverifiedMembers);

  const [loading, setLoading] = useState<boolean>(false);

  const columns: IColumn<IListUnverifiedMembers>[] = [
    {
      title: "REF",
      dataIndex: "publisherId",
      sortable: false,
      render: (text) => {
        return <>{text ? text : "home"}</>;
      },
    },
    {
      title: "ID",
      dataIndex: "email",
      sortable: false,
      customHeaderTable: "pl-[96px]",
      render: (text) => {
        if (!text) return "-";
        return (
          <div className="flex flex-row items-center gap-2">
            <Tooltip message={text as string} position="left">
              <div>{text as string}</div>
            </Tooltip>
          </div>
        );
      },
    },
    {
      title: "Sign-up date",
      dataIndex: "createdAt",
      sortable: false,
      render: (text) => {
        return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "IP Used for Sign-up",
      dataIndex: "ipSignup",
      sortable: false,
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
  ];

  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: filters.toDate ? moment(filters.toDate).valueOf() : moment().valueOf(),
      maxDate: filters.toDate
        ? moment(filters.toDate).format("YYYY-MM-DD")
        : moment().format("YYYY-MM-DD"),
    };
  }, [filters]);

  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(filters.fromDate).valueOf(),
      minDate: moment(filters.fromDate).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [filters]);

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(unverifiedMembersActions.setFilters({ ...filters, page }));
    },
    [dispatch, filters]
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      dispatch(unverifiedMembersActions.setFilters({ ...filters, size, page }));
    },
    [dispatch, filters]
  );

  const handleChangeFilters = useCallback(
    (value: string | number, keyToChange: keyof IUnverifiedMembersFilter) => {
      dispatch(unverifiedMembersActions.setFilters({ ...filters, [keyToChange]: value }));
    },
    [dispatch, filters]
  );

  const handleBlurInput = useCallback(
    (value: string | number, keyToChange: keyof IUnverifiedMembersFilter) => {
      let datePicked = value;
      if (
        (keyToChange === "fromDate" || keyToChange === "toDate") &&
        moment(datePicked).valueOf() > moment().valueOf()
      ) {
        datePicked = moment().format("YYYY-MM-DD");
        dispatch(
          unverifiedMembersActions.setFilters({
            ...filters,
            [keyToChange]: datePicked,
          })
        );
      }
      if (
        (keyToChange === "fromDate" &&
          (!filters.toDate || moment(datePicked).valueOf() > moment(filters.toDate).valueOf())) ||
        (keyToChange === "toDate" &&
          moment(datePicked).valueOf() < moment(filters.fromDate).valueOf())
      )
        dispatch(
          unverifiedMembersActions.setFilters({
            ...filters,
            fromDate: String(datePicked),
            toDate: String(datePicked),
          })
        );
    },
    [dispatch, filters]
  );

  const fetchUnverifiedMemebers = useCallback(async () => {
    try {
      const params = removeEmptyElementFromObj({
        is_verify: "no",
        keyword: filters.search,
        page: 1,
        limit: filters.size,
        date_type: filters.date_type,
        start_date: filters.fromDate,
        end_date: filters.toDate,
        search_by: filters.searchBy,
      });
      const res = await userAPI.getUserList({ ...params });
      return {
        total: Number(res.data.data.total),
        data: res.data.data.data.map((item) => {
          // switch (filters.searchBy) {
          //   case "id":
          //     return item.email || item.social?.socialId || null;
          //   case "pid":
          //     return item.publisherId;
          //   case "ip":
          //     return item.ipSignup;
          //   default:
          //     return null;
          // }
          return item.email;
        }),
      };
    } catch {
      return null;
    }
  }, [filters]);

  const handleClickSearch = useCallback(async () => {
    try {
      setLoading(true);
      const params = removeEmptyElementFromObj({
        keyword: filters.search,
        page: 1,
        limit: filters.size,
        date_type: filters.date_type,
        start_date: filters.fromDate,
        end_date: filters.toDate,
        search_by: filters.searchBy,
      });
      await dispatch(unverifiedMembersAsyncActions.getUnverifiedMembers({ ...params }));
      setLoading(false);
    } catch {
      return;
    }
  }, [dispatch, filters]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      const params = removeEmptyElementFromObj({
        keyword: filters.search,
        page: filters.page,
        limit: filters.size,
        date_type: filters.date_type,
        start_date: filters.fromDate,
        end_date: filters.toDate,
        search_by: filters.searchBy,
      });
      await dispatch(unverifiedMembersAsyncActions.getUnverifiedMembers({ ...params }));
      setLoading(false);
    })();
  }, [dispatch, filters.page, filters.size]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_180px_1fr] h-full pb-7 px-9 mt-3 overflow-auto">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} User Management {">"} Unverified Members
      </div>
      <div className="flex flex-col gap-5 border-t">
        <p className="font-bold text-[#171717]/90 w-full text-[18px] underline">User List</p>
        <div className="pl-[15px] left-0 gap-2 flex flex-rows text-[15px]">
          <div className="font-medium">Total Users:</div>
          <div>{filters.total}</div>
        </div>
        <div className="px-[15px] grid grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr_0.5fr] gap-5">
          <label className="w-full h-10 px-4 flex items-center min-w-[110px] bg-white border-[2px] border-solid border-[#171717]/20 rounded-xl text-[#171717]/90">
            Sign-up Date
          </label>
          <Input
            type="date"
            className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
            value={filters.fromDate}
            min={fromDatePicker.minDate}
            max={fromDatePicker.maxDate}
            onChange={(e) => handleChangeFilters(e.target.value, "fromDate")}
            onBlur={(e) => {
              handleBlurInput(e.target.value, "fromDate");
            }}
            placeholder="From"
            required={true}
          />
          <Input
            type="date"
            className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
            value={filters.toDate}
            min={toDatePicker.minDate}
            max={toDatePicker.maxDate}
            onChange={(e) => handleChangeFilters(e.target.value, "toDate")}
            onBlur={(e) => {
              handleBlurInput(e.target.value, "toDate");
            }}
            placeholder={filters.fromDate ? "" : "To"}
            required={true}
          />
          <SelectBox
            defaultValue={filters.searchBy}
            options={listSearchBy}
            onChange={(value) => handleChangeFilters(value, "searchBy")}
            customClassName="text-[14px]"
          />
          <SearchTerm
            handleChangeInput={(value) => handleChangeFilters(value, "search")}
            filters={filters}
            callbackApi={fetchUnverifiedMemebers}
            placeHolder={
              filters.searchBy === "id" ? "ID" : filters.searchBy === "pid" ? "REF" : "IP"
            }
            defaultValue={filters.search}
            handleEnterSearch={handleClickSearch}
          />
          <Button className="btn btn-primary btn-md" onClick={handleClickSearch}>
            Search
          </Button>
        </div>
      </div>
      <div className="col-span-1 border-t">
        <Table
          displayTotal
          columns={columns}
          data={listUnverifiedMembers}
          isQuery={!!filters.search}
          textNoDataSearch="No user account found for this search"
          handleChangePage={handleChangePage}
          filter={filters}
          handleChangeItemPerPage={handleChangeItemPerPage}
          customDisplayData="flex flex-row items-center justify-start"
          isBorderForNo={false}
          isRevertIndexNumber={true}
          loading={loading}
        />
      </div>
    </div>
  );
};

export default UnverifiedMembersComponent;
