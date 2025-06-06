// import classNames from "classnames";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo } from "react";
// import { listLoginSNS } from "../constants/social";
import {
  deleteAccountActions,
  deleteAccountAsyncActions,
  IDeleteAccountFilterParams,
} from "../features/customerService/deleteAccountSlice";
import userAPI from "../features/user/userAPI";
import { IPlayer } from "../features/user/userSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { removeEmptyElementFromObj } from "../utils/utils";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
// import Tooltip from "./bases/Tooltip";

import SearchTerm from "./commons/SearchTerm";
import Table, { IColumn } from "./commons/Table";
import { TDatePicker } from "./UserActivityTrackingComponent";

const DeleteAccountsComponent = () => {
  const { filters, listDeleteAccount, loading } = useAppSelector((state) => state.deleteAccount);
  const dispatch = useAppDispatch();
  const router = useRouter();

  const columns: IColumn<IPlayer>[] = [];
  // const columns: IColumn<IPlayer>[] = [
  //   {
  //     title: "Submitted Date",
  //     dataIndex: "deletedAt",
  //     sortable: false,
  //     customClassTd: "text-center",

  //     render: (text) => {
  //       return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
  //     },
  //   },
  //   {
  //     title: "Comment",
  //     dataIndex: "comment",
  //     sortable: false,
  //     customClassTd: "text-center",
  //     customWrapper: "flex justify-center",
  //     render: (text, item) => {
  //       return (
  //         <div
  //           className="text-ellipsis overflow-hidden whitespace-nowrap max-w-[18vw]"
  //           title={item?.comment}
  //         >
  //           {item?.comment || "-"}
  //         </div>
  //       );
  //     },
  //   },
  //   {
  //     title: "ID",
  //     dataIndex: "email",
  //     sortable: false,
  //     customClassTd: "text-center",
  //     width: "16vw",
  //     render: (text, item) => {
  //       return (
  //         <div className="flex flex-row justify-start items-center gap-2">
  //           <div className="w-[27px] h-[27px]">
  //             {item?.social && (
  //               <div className={listLoginSNS.find((ele) => ele.type === item.social?.type)?.class}>
  //                 {listLoginSNS.find((ele) => ele.type === item.social?.type)?.icon}
  //               </div>
  //             )}
  //           </div>
  //           <Tooltip
  //             message={(text as string) || (item?.social?.socialId as string)}
  //             position="left"
  //           >
  //             <div
  //               className={classNames({
  //                 "text-red-600": item?.userSanctions?.status === "banned",
  //               })}
  //             >
  //               {(text as string) || (item?.social?.socialId as string)}
  //             </div>
  //           </Tooltip>
  //         </div>
  //       );
  //     },
  //   },
  //   {
  //     title: "User Information",
  //     render: (text, item) => {
  //       return (
  //         <div className="flex justify-center">
  //           <Button
  //             className="btn btn-primary btn-md"
  //             onClick={() =>
  //               router.push(
  //                 `/user-management/member-list/member-details?email=${item?.email}&id=${item?.id}`
  //               )
  //             }
  //           >
  //             View
  //           </Button>
  //         </div>
  //       );
  //     },
  //   },
  // ];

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
      dispatch(deleteAccountActions.handleChangeFilter({ ...filters, page }));
    },
    [dispatch, filters]
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      dispatch(deleteAccountActions.handleChangeFilter({ ...filters, take: size, page }));
    },
    [dispatch, filters]
  );

  const handleGetData = useCallback(async () => {
    dispatch(deleteAccountActions.handleSetLoading(true));
    const params = removeEmptyElementFromObj({
      keyword: filters.keyword,
      page: filters.page,
      take: filters.take,
      date_type: filters.date_type as "Signup" | "Login" | "Deleted",
      start_date: filters.fromDate,
      end_date: filters.toDate,
      search_by: filters.searchBy,
      filter_type: filters.filter_type,
    });
    await dispatch(deleteAccountAsyncActions.fetchDeleteAccountList(params));
  }, [dispatch, filters]);

  const handleChangeFilters = useCallback(
    (value: string | number, keyToChange: keyof IDeleteAccountFilterParams) => {
      if (
        (keyToChange === "fromDate" &&
          (filters.toDate === "" || moment(value).valueOf() > moment(filters.toDate).valueOf())) ||
        (keyToChange === "toDate" && moment(value).valueOf() < moment(filters.fromDate).valueOf())
      ) {
        dispatch(
          deleteAccountActions.handleChangeFilter({
            ...filters,
            fromDate: String(value),
            toDate: String(value),
          })
        );
      } else {
        dispatch(deleteAccountActions.handleChangeFilter({ ...filters, [keyToChange]: value }));
      }
    },
    [filters, dispatch]
  );

  const handleSearch = useCallback(() => {
    handleChangeFilters(1, "page");
    handleGetData();
  }, [handleGetData, handleChangeFilters]);

  const fetchSuggestList = useCallback(async () => {
    try {
      const params = removeEmptyElementFromObj({
        keyword: filters.keyword,
        page: 1,
        take: filters.take,
        date_type: filters.date_type as "Signup" | "Login" | "Deleted",
        start_date: filters.fromDate,
        end_date: filters.toDate,
        search_by: filters.searchBy,
        filter_type: filters.filter_type,
      });

      const res = await userAPI.getUserList({ ...params });
      return {
        total: Number(res.data.data.total),
        data: res.data.data.data.map((item) => {
          return item.email;
          // return item.email || item.social?.socialId || null;
        }),
        social: [],
        // social: filters.searchBy === "id" && res.data.users.map((item) => item.social),
      };
    } catch {
      return null;
    }
  }, [filters]);

  useEffect(() => {
    handleGetData();
  }, [filters.page, filters.take]);

  useEffect(() => {
    return () => {
      dispatch(deleteAccountActions.resetState());
    };
  }, [dispatch]);

  return (
    <div className="h-full pb-7">
      <div className="grid grid-cols-none grid-rows-[80px_110px_1fr] h-full pb-7 px-9 mt-3">
        <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center border-b pb-3">
          Admin {">"} Customer Service {">"} Delete Account
        </div>
        <div>
          <div className="flex flex-row items-center justify-between mb-4">
            <h3 className="font-bold text-[#171717]/90 w-full text-[18px] pl-[24px] underline">
              User List
            </h3>
          </div>
          <div className="flex gap-12 items-center px-[48px]">
            <Input
              className="input-border input-sm text-[14px] disabled:bg-transparent"
              defaultValue="Submitted Date"
              disabled
            />
            <Input
              type="date"
              className="input-sm input-border cursor-pointer input-date text-[14px] min-w-[190px]"
              value={filters.fromDate}
              min={fromDatePicker.minDate}
              max={fromDatePicker.maxDate}
              onChange={(e) => handleChangeFilters(e.target.value, "fromDate")}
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
              placeholder="To"
              required={true}
            />
            <SearchTerm
              handleChangeInput={(value) => handleChangeFilters(value, "keyword")}
              placeHolder="ID"
              callbackApi={fetchSuggestList}
              handleEnterSearch={handleGetData}
            />
            <Button
              onClick={handleSearch}
              className="btn-primary font-input px-3 py-[10px] rounded-lg"
            >
              Search
            </Button>
          </div>
          <div className="flex items-center px-[48px] mt-5 gap-8"></div>
        </div>
        <div className="col-span-1 border-t">
          <Table
            displayTotal
            columns={columns}
            data={listDeleteAccount}
            isQuery={!!filters.keyword}
            textNoDataSearch="No user account found for this search"
            handleChangePage={handleChangePage}
            filter={{ ...filters, size: filters.take }}
            handleChangeItemPerPage={handleChangeItemPerPage}
            isDisplayHeaderCenter={true}
            isBorderForNo={false}
            isRevertIndexNumber={true}
            loading={loading}
          />
        </div>
      </div>
    </div>
  );
};

export default DeleteAccountsComponent;
