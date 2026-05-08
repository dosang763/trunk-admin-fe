import classNames from "classnames";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo } from "react";
import { listLoginSNS } from "../constants/social";
import {
  IFiltersTransBurn,
  ITransBurn,
  transBurnActions,
  transBurnAsyncActions,
} from "../features/transBurn/transBurnSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { formatIntBalance, shortenString } from "../utils/format";
import { getFromSubType } from "../utils/userActivityTrackingUtils";
import { removeEmptyElementFromObj } from "../utils/utils";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import Tooltip from "./bases/Tooltip";
import Table, { IColumn } from "./commons/Table";
import { TDatePicker } from "./UserActivityTrackingComponent";

// interface Props {}

const TransactionBurningComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { transBurnList, filters } = useAppSelector((state) => state.transBurn);

  const newTransBurnList = transBurnList.map((e: any) => {
    if (e.txHistory) {
      const user = e.txHistory?.user;
      const subType = e.txHistory?.type;
      return {
        ...e,
        user,
        subType: subType,
      };
    }
    return e;
  });

  const totalBurning = {
    totalBurnSGT: filters.totalBurnSGT || "",
    totalBurnSRT: filters.totalBurnSRT || "",
  };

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

  const columns: IColumn<ITransBurn>[] = [
    {
      title: "Burn Time",
      dataIndex: "createdAt",
      render: (text) => {
        if (!text) return;
        return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "User",
      dataIndex: "user",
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
                {shortenString(
                  (user.email as string) || (user?.social?.socialId as string),
                  user?.email ? 20 : 18
                )}
              </div>
            </Tooltip>
          </div>
        );
      },
    },
    {
      title: "Action",
      dataIndex: "subType",
      render: (_, item) => getFromSubType(item as unknown as ITransBurn).action,
    },
    {
      title: "Burn (FLKZ)",
      dataIndex: "burnSGT",
      render: (text) => {
        return (
          <Tooltip message={formatIntBalance(text as string, 18)} className="whitespace-nowrap">
            <div className="whitespace-nowrap">
              {shortenString(formatIntBalance(text as string), 10, true)}
            </div>
          </Tooltip>
        );
      },
    },
    {
      title: "Burn (EP)",
      dataIndex: "burnSRT",
      render: (text) => {
        return (
          <Tooltip message={formatIntBalance(text as string, 18)} className="whitespace-nowrap">
            <div className="whitespace-nowrap">
              {shortenString(formatIntBalance(text as string), 10, true)}
            </div>
          </Tooltip>
        );
      },
    },
    {
      title: "More Info",
      render: (text, item) => {
        return (
          <Button
            className="btn btn-primary btn-md"
          // onClick={() =>
          //   router.push(
          //     `/user-management/member-list/member-details?email=${
          //       item?.user?.email || item?.user?.social?.socialId
          //     }&id=${item?.userId}`
          //   )
          // }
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
      dispatch(transBurnActions.setFilter({ ...filters, page }));
    },
    [dispatch, filters]
  );

  const handleChangeItemPerPage = useCallback(
    (limit: number, page: number) => {
      dispatch(transBurnActions.setFilter({ ...filters, limit, page }));
    },
    [dispatch, filters]
  );

  const handleChangeFilters = useCallback(
    (value: string | number, keyToChange: keyof IFiltersTransBurn) => {
      dispatch(transBurnActions.setFilter({ ...filters, [keyToChange]: value }));
    },
    [dispatch, filters]
  );

  const handleBlurInput = useCallback(
    (value: string | number, keyToChange: keyof IFiltersTransBurn) => {
      let datePicked = value;
      if (
        (keyToChange === "fromTime" || keyToChange === "toTime") &&
        moment(datePicked).valueOf() > moment().valueOf()
      ) {
        datePicked = moment().format("YYYY-MM-DD");
        dispatch(transBurnActions.setFilter({ ...filters, [keyToChange]: datePicked }));
      }
      if (
        (keyToChange === "fromTime" &&
          (!filters.toTime || moment(datePicked).valueOf() > moment(filters.toTime).valueOf())) ||
        (keyToChange === "toTime" &&
          moment(datePicked).valueOf() < moment(filters.fromTime).valueOf())
      )
        dispatch(
          transBurnActions.setFilter({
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
        transBurnAsyncActions.fetchTransBurnList({
          ...params,
          page: 1,
        })
      );
    } catch {
      return;
    }
  }, [dispatch, filters]);

  useEffect(() => {
    const params = removeEmptyElementFromObj({ ...filters });
    dispatch(
      transBurnAsyncActions.fetchTransBurnList({
        ...params,
      })
    );
  }, [filters.page, filters.limit]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_120px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Transaction {">"} Burning List
      </div>
      <div className="relative flex flex-col border-t gap-5">
        <p className="font-bold text-[#171717]/90 w-full text-[18px] underline pl-6">
          Burning List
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
          <Button className="btn btn-primary btn-md px-12" onClick={handleClickSearch}>
            Search
          </Button>
        </div>
      </div>
      <div className="col-span-1 border-t">
        <Table
          displayTotal
          columns={columns}
          data={newTransBurnList}
          handleChangePage={handleChangePage}
          filter={{ ...filters, size: filters.limit }}
          handleChangeItemPerPage={handleChangeItemPerPage}
          isRevertIndexNumber={true}
          isDisplayHeaderCenter={true}
          customDisplayData="flex flex-row items-center justify-center"
          isBurnTable={true}
          totalBurning={totalBurning}
        />
      </div>
    </div>
  );
};

export default TransactionBurningComponent;
