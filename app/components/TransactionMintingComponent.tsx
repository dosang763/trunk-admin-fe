import classNames from "classnames";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo } from "react";
import { listLoginSNS } from "../constants/social";
import transMintAPI from "../features/transMint/transMintAPI";
import {
  IFiltersTransMint,
  ITransMint,
  transMintActions,
  transMintAsyncActions,
} from "../features/transMint/transMintSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { shortenString } from "../utils/format";
import { removeEmptyElementFromObj } from "../utils/utils";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import SelectBox from "./bases/SelectBox";
import Tooltip from "./bases/Tooltip";
import SearchTerm from "./commons/SearchTerm";
import Table, { IColumn } from "./commons/Table";
import { TDatePicker } from "./UserActivityTrackingComponent";

const listSearchBy = [{ label: "User ID", value: "user_id" }];

const TransactionMintingComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { transMintList, filters } = useAppSelector((state) => state.transMint);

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

  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(filters.fromTime).valueOf(),
      minDate: moment(filters.fromTime).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [filters]);

  const columns: IColumn<ITransMint>[] = [
    {
      title: "Time of Mint",
      dataIndex: "createdAt",
      render: (text) => {
        if (!text) return;
        return (
          <div className="flex flex-row items-center justify-center">
            {moment(String(text)).format("YYYY-MM-DD HH:mm:ss")}
          </div>
        );
      },
      customHeaderTable: "border-r border-[#171717]/10 leading-[20px]",
    },
    {
      title: "User",
      dataIndex: "fromUser",
      render: (user: any) => {
        return (
          <div className="flex flex-row items-center gap-2">
            <div className="w-[27px] h-[27px]">
              {user?.social && (
                <div className={listLoginSNS.find((ele) => ele.type === user?.social?.type)?.class}>
                  {listLoginSNS.find((ele) => ele.type === user?.social?.type)?.icon}
                </div>
              )}
            </div>
            <Tooltip
              message={(user?.email as string) || (user?.social?.socialId as string)}
              position="left"
            >
              <div
                className={classNames({
                  "cursor-pointer": true,
                  "text-red-600": user?.userSanctions?.status === "banned",
                })}
                onClick={() => handleClickEmail(user?.email || user?.social?.socialId, user?.id)}
              >
                {shortenString(
                  (user?.email as string) || (user?.social?.socialId as string),
                  user?.email ? 20 : 18
                )}
              </div>
            </Tooltip>
          </div>
        );
      },
      customHeaderTable: "border-r border-[#171717]/10 leading-[20px]",
    },
    {
      title: "Action1",
      dataIndex: "action1",
      render: (text, item) => {
        return (
          <div className="w-full grid grid-cols-[1fr_1fr] self-center">
            <div className="-my-[24px] flex flex-row items-center justify-center border-r border-[#171717]/10 leading-[30px]">
              {item?.action1.rarity}
            </div>
            <div className="flex flex-row items-center justify-center">{item?.action1.nftId}</div>
          </div>
        );
      },
      customHeaderTable: "border-r border-[#171717]/10 leading-[20px]",
    },
    {
      title: "Action2",
      dataIndex: "action2",
      render: (text, item) => {
        return (
          <div className="w-full grid grid-cols-[1fr_1fr] self-center">
            <div className="-my-[24px] flex flex-row items-center justify-center border-r border-[#171717]/10 leading-[30px]">
              {item?.action2.rarity}
            </div>
            <div className="flex flex-row items-center justify-center">{item?.action2.nftId}</div>
          </div>
        );
      },
      customHeaderTable: "border-r border-[#171717]/10 leading-[20px]",
    },
    {
      title: "Asset",
      dataIndex: "asset",
      render: (text, item) => {
        return (
          <div className="h-full w-full grid grid-cols-[1fr_1fr] self-center">
            <div className="-my-[24px] flex flex-row items-center justify-center border-r border-[#171717]/10 leading-[30px]">
              {item?.asset.rarity}
            </div>
            <div className="flex flex-row items-center justify-center">{item?.asset.nftId}</div>
          </div>
        );
      },
      customHeaderTable: "border-r border-[#171717]/10 leading-[20px]",
    },
    {
      title: "Detailed Information",
      render: (text, item) => {
        return (
          <div className="flex flex-row items-center justify-center">
            <Button
              className="btn btn-primary btn-md"
              onClick={() =>
                router.push(
                  `/user-management/member-list/member-details?email=${item?.from}&id=${item?.userId}`
                )
              }
            >
              View
            </Button>
          </div>
        );
      },
    },
  ];

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(transMintActions.setFilter({ ...filters, page }));
    },
    [dispatch, filters]
  );

  const handleChangeItemPerPage = useCallback(
    (limit: number, page: number) => {
      dispatch(transMintActions.setFilter({ ...filters, limit, page }));
    },
    [dispatch, filters]
  );

  const handleChangeFilters = useCallback(
    (value: string | number, keyToChange: keyof IFiltersTransMint) => {
      dispatch(transMintActions.setFilter({ ...filters, [keyToChange]: value }));
    },
    [dispatch, filters]
  );

  const handleBlurInput = useCallback(
    (value: string | number, keyToChange: keyof IFiltersTransMint) => {
      let datePicked = value;
      if (
        (keyToChange === "fromTime" || keyToChange === "toTime") &&
        moment(datePicked).valueOf() > moment().valueOf()
      ) {
        datePicked = moment().format("YYYY-MM-DD");
        dispatch(transMintActions.setFilter({ ...filters, [keyToChange]: datePicked }));
      }
      if (
        (keyToChange === "fromTime" &&
          (!filters.toTime || moment(datePicked).valueOf() > moment(filters.toTime).valueOf())) ||
        (keyToChange === "toTime" &&
          moment(datePicked).valueOf() < moment(filters.fromTime).valueOf())
      )
        dispatch(
          transMintActions.setFilter({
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
      delete params.totalPage;
      dispatch(
        transMintAsyncActions.fetchTransMintList({
          ...params,
          page: 1,
        })
      );
    } catch {
      return;
    }
  }, [dispatch, filters]);

  const fetchSuggestList = useCallback(async () => {
    try {
      const res = await transMintAPI.getTransMint({
        page: 1,
        limit: filters.limit,
        search: filters.search,
        searchBy: filters.searchBy,
      });
      return {
        total: res.data.total,
        data: res.data.data.map((item) => {
          return item.fromUser.email.toString();
        }),
      };
    } catch {
      return null;
    }
  }, [filters]);

  useEffect(() => {
    const params = removeEmptyElementFromObj({ ...filters });
    delete params.totalPage;
    dispatch(transMintAsyncActions.fetchTransMintList({ ...params }));
  }, [filters.page, filters.limit]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_120px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Transaction {">"} Minting List
      </div>
      <div className="relative flex flex-col border-t gap-5">
        <p className="font-bold text-[#171717]/90 w-full text-[18px] underline pl-6">
          Minting List
        </p>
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
          <SelectBox
            defaultValue={filters.searchBy}
            options={listSearchBy}
            onChange={(value) => handleChangeFilters(value, "searchBy")}
            customClassName="text-[14px]"
          />
          <SearchTerm
            handleChangeInput={(value) => handleChangeFilters(value, "search")}
            placeHolder={filters.searchBy}
            defaultValue={filters.search}
            callbackApi={fetchSuggestList}
            handleEnterSearch={handleClickSearch}
          />
          <Button className="btn btn-primary btn-md w-1/2" onClick={handleClickSearch}>
            Search
          </Button>
        </div>
      </div>
      <div className="col-span-1 border-t">
        <Table
          displayTotal
          columns={columns}
          data={transMintList}
          textNoDataSearch="No user account found for this search"
          handleChangePage={handleChangePage}
          filter={{ ...filters, size: filters.limit }}
          handleChangeItemPerPage={handleChangeItemPerPage}
          customBodyTable="text-[14px]"
          isDisplayHeaderCenter={true}
          isBorderForNo={true}
          isRevertIndexNumber={true}
          customDisplayData="flex flex-row items-center justify-center"
        />
      </div>
    </div>
  );
};

export default TransactionMintingComponent;
