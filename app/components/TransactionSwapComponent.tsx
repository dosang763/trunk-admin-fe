import classNames from "classnames";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo } from "react";
import { listLoginSNS } from "../constants/social";
import swapRequestAPI from "../features/swap/swapAPI";
import {
  swapRequestActions,
  swapRequestAsyncActions,
  TFiltersTransSwap,
  TFromField,
  TSwapRequestData,
  TToField,
} from "../features/swap/swapSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { shortenString } from "../utils/format";
import { removeEmptyElementFromObj } from "../utils/utils";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import Tooltip from "./bases/Tooltip";
import SearchBar from "./commons/SearchBar";
import Table, { IColumn } from "./commons/Table";
import { TDatePicker } from "./UserActivityTrackingComponent";

const searchField = [
  {
    label: "Email address",
    key: "email",
  },
];

const listTransactionType = [
  { label: "Token", value: "all" },
  { label: "From FLKZ", value: "sgt" },
  { label: "From EP", value: "srt" },
];

const listSearchBy = [{ label: "ID", value: "id" }];

const TransactionSwapConponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { historyList, filters } = useAppSelector((state) => state.swap);

  const handleClickEmail = useCallback(
    (email: string, userId: number | string) => {
      if (!email || !userId) return;
      router.push(
        `/user-management/member-list/member-details?email=${encodeURIComponent(
          String(email)
        )}&id=${userId}`
      );
    },
    [router]
  );

  const columns: IColumn<TSwapRequestData>[] = [
    {
      title: "Date",
      dataIndex: "time",
      sortable: false,
      render: (text) => (
        <div className="white">{moment(text as string).format("YYYY-MM-DD HH:mm:ss")}</div>
      ),
      // width: "25%",
    },
    {
      title: "ID",
      dataIndex: "user",
      sortable: false,
      render: (user: any) => {
        if (!user) return "-";
        return (
          <div className="flex flex-row items-center gap-2">
            <div className="w-[27px] h-[27px]">
              {user.social && (
                <div className={listLoginSNS.find((ele) => ele.type === user.social?.type)?.class}>
                  {listLoginSNS.find((ele) => ele.type === user.social?.type)?.icon}
                </div>
              )}
            </div>
            <Tooltip
              message={(user.email as string) || (user?.social?.socialId as string)}
              position="left"
            >
              <div
                className={classNames({
                  "cursor-pointer": true,
                  "text-red-600": user?.userSanctions?.status === "banned",
                })}
                onClick={() => handleClickEmail(user?.email || user?.social?.socialId, user?.id)}
              >
                {shortenString((user.email as string) || (user?.social?.socialId as string), 20)}
              </div>
            </Tooltip>
          </div>
        );
      },
      // width: "30%",
    },
    {
      title: "From",
      dataIndex: "from",
      sortable: false,
      render: (text) => {
        const { fromCoin, fromAmount } = text as TFromField;
        return (
          <Tooltip message={Number(fromAmount).toString()} position="left">
            {fromCoin === "0" ? (
              <div>{shortenString(Number(fromAmount).toString(), 6)} EP</div>
            ) : (
              <div>{shortenString(Number(fromAmount).toString(), 6)} FLKZ</div>
            )}
          </Tooltip>
        );
      },
      // width: "18%",
    },
    {
      title: "To",
      dataIndex: "to",
      sortable: false,
      render: (text) => {
        const { toCoin, toAmount } = text as unknown as TToField;
        return (
          <Tooltip message={Number(toAmount).toString()} position="left">
            {toCoin === "0" ? (
              <div>{shortenString(Number(toAmount).toString(), 6)} EP</div>
            ) : (
              <div>{shortenString(Number(toAmount).toString(), 6)} FLKZ</div>
            )}
          </Tooltip>
        );
      },
      // width: "18%",
    },
    {
      title: "More Info",
      render: (text, item) => {
        return (
          <Button
            className="btn btn-primary btn-md"
            onClick={() =>
              router.push(
                `/user-management/member-list/member-details?email=${item?.email}&id=${item?.userId}`
              )
            }
          >
            View
          </Button>
        );
      },
    },
  ];

  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: filters.toTime ? moment(filters.toTime).valueOf() : moment().valueOf(),
      maxDate: filters.toTime
        ? moment(filters.toTime).format("YYYY-MM-DD")
        : moment().format("YYYY-MM-DD"),
    };
  }, [filters]);

  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(filters.fromTime).valueOf(),
      minDate: moment(filters.fromTime).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [filters]);

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(
        swapRequestActions.setFilter({
          ...filters,
          page,
        })
      );
    },
    [dispatch, filters]
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      dispatch(
        swapRequestActions.setFilter({
          ...filters,
          page,
          limit: size,
        })
      );
    },
    [filters, dispatch]
  );

  const fetchSuggestList = useCallback(
    async (email: string, page = 1) => {
      try {
        const res = await swapRequestAPI.fetchSwapRequestLists({
          email: email,
          page: page ? page : 1,
          limit: filters.limit,
        });
        return {
          total: res.data.total,
          data: res.data.data.map((item) => {
            return {
              email: item.user?.email,
            };
          }),
        };
      } catch {
        return null;
      }
    },
    [filters]
  );

  const handleChangeFilters = useCallback(
    (value: string | number, keyToChange: keyof TFiltersTransSwap) => {
      dispatch(swapRequestActions.setFilter({ ...filters, [keyToChange]: value }));
    },
    [dispatch, filters]
  );

  const handleBlurInput = useCallback(
    (value: string | number, keyToChange: keyof TFiltersTransSwap) => {
      let datePicked = value;
      if (
        (keyToChange === "fromTime" || keyToChange === "toTime") &&
        moment(datePicked).valueOf() > moment().valueOf()
      ) {
        datePicked = moment().format("YYYY-MM-DD");
        dispatch(swapRequestActions.setFilter({ ...filters, [keyToChange]: datePicked }));
      }
      if (
        (keyToChange === "fromTime" &&
          (!filters.toTime || moment(datePicked).valueOf() > moment(filters.toTime).valueOf())) ||
        (keyToChange === "toTime" &&
          moment(datePicked).valueOf() < moment(filters.fromTime).valueOf())
      )
        dispatch(
          swapRequestActions.setFilter({
            ...filters,
            fromTime: String(datePicked),
            toTime: String(datePicked),
          })
        );
    },
    [dispatch, filters]
  );

  const handleClickSearch = useCallback(async () => {
    try {
      const params = removeEmptyElementFromObj({ ...filters });
      dispatch(
        swapRequestAsyncActions.fetchSwapRequestList({
          ...params,
          page: 1,
        })
      );
    } catch {
      return;
    }
  }, [dispatch, filters]);

  useEffect(() => {
    const args = removeEmptyElementFromObj({ ...filters });
    dispatch(swapRequestAsyncActions.fetchSwapRequestList(args));
  }, [dispatch, filters.page, filters.limit]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_180px_1fr] h-full pb-7 px-9 mt-3 overflow-auto">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Transaction {">"} Swap list
      </div>
      <div className="relative flex flex-col border-t gap-5">
        <p className="font-bold text-[#171717]/90 w-full text-[18px] underline pl-6">Swap List</p>
        <div className="px-12 gap-12 flex flex-row">
          <Input
            type="date"
            className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
            value={filters.fromTime}
            min={fromDatePicker.minDate}
            max={fromDatePicker.maxDate}
            onChange={(e) => handleChangeFilters(e.target.value, "fromTime")}
            onBlur={(e) => handleBlurInput(e.target.value, "fromTime")}
            placeholder="From"
            required={true}
          />
          <Input
            type="date"
            className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
            value={filters.toTime}
            min={toDatePicker.minDate}
            max={toDatePicker.maxDate}
            onChange={(e) => handleChangeFilters(e.target.value, "toTime")}
            onBlur={(e) => handleBlurInput(e.target.value, "toTime")}
            placeholder={filters.fromTime ? "" : "To"}
            required={true}
          />
        </div>
        <div className="px-12 gap-8 flex flex-row">
          <SelectBox
            defaultValue={filters.filter}
            options={listTransactionType}
            onChange={(value) => handleChangeFilters(value, "filter")}
            customClassName="text-[14px]"
          />
          <SelectBox
            defaultValue={filters.searchBy}
            options={listSearchBy}
            onChange={(value) => handleChangeFilters(value, "searchBy")}
            customClassName="text-[14px]"
          />
          <SearchBar
            handleSubmitQuery={(value) => handleChangeFilters(value, "email")}
            // callbackApi={fetchSuggestList}
            placeHolder="ID"
            textNoResult="No user account found"
            textSearchAll="Press Enter to search all users"
            filterField={searchField}
            defaultValue={filters.email}
            isHaveHeaderTab={false}
            handleEnterSearch={handleClickSearch}
          />
          <Button className="btn btn-primary btn-md w-1/2" onClick={handleClickSearch}>
            Search
          </Button>
        </div>
      </div>
      <div className="col-span-1 border-t">
        <Table
          columns={columns}
          data={historyList}
          textNoDataSearch="No users found for this search"
          handleChangePage={handleChangePage}
          isQuery={!!filters.email}
          filter={{ ...filters, size: filters.limit }}
          handleChangeItemPerPage={handleChangeItemPerPage}
          displayTotal={true}
          isRevertIndexNumber={true}
          isDisplayHeaderCenter={true}
          customDisplayData="flex flex-row items-center justify-center"
        />
      </div>
    </div>
  );
};
export default TransactionSwapConponent;
