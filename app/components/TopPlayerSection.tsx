import classNames from "classnames";
import moment from "moment";
import React, { useCallback, useEffect, useMemo } from "react";
import { listLoginSNS } from "../constants/social";
import { IPlayer, IUserFilterParams, getTopPlayers, userActions } from "../features/user/userSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { formatIntBalance, shortenString } from "../utils/format";
import { formatCommaNumber } from "../utils/number";
import { Input } from "./bases/Input";
import Tooltip from "./bases/Tooltip";
import Table, { IColumn } from "./commons/Table";

type TDatePicker = {
  minValue: number;
  minDate: string;
  maxValue: number;
  maxDate: string;
};

const TopPlayerSection: React.FC = () => {
  const dispatch = useAppDispatch();
  const { topPlayers, userFilter } = useAppSelector((state) => state.user);

  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: moment(userFilter.to).valueOf(),
      maxDate: moment(userFilter.to).format("YYYY-MM-DD"),
    };
  }, [userFilter]);

  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(userFilter.from).valueOf(),
      minDate: moment(userFilter.from).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [userFilter]);

  const columns: Array<IColumn<IPlayer>> = [];
  // const columns: Array<IColumn<IPlayer>> = [
  //   {
  //     title: "Email address",
  //     dataIndex: "email",
  //     customHeaderTable: "pl-[51px]",
  //     render: (text, item) => {
  //       return (
  //         <div className="flex flex-row items-center gap-2">
  //           <div className="w-[27px] h-[27px]">
  //             {item?.social_id && (
  //               <div className={listLoginSNS.find((ele) => ele.type === item.type)?.class}>
  //                 {listLoginSNS.find((ele) => ele.type === item.type)?.icon}
  //               </div>
  //             )}
  //           </div>
  //           <Tooltip message={(text as string) || (item?.social_id as string)} position="left">
  //             <div
  //               className={classNames({
  //                 "text-red-600": item?.userSanctions?.status === "banned",
  //               })}
  //             >
  //               {shortenString((text as string) || (item?.social_id as string), 20)}
  //             </div>
  //           </Tooltip>
  //         </div>
  //       );
  //     },
  //   },
  //   {
  //     title: "EP earning",
  //     dataIndex: "RTEarned",
  //     render: (text) => (
  //       <Tooltip
  //         message={`${formatCommaNumber(String(Number(text)))} EP`}
  //         position="center"
  //         className="whitespace-nowrap"
  //       >
  //         <div>{`${shortenString(formatIntBalance(text as string), 10, true)} EP`}</div>
  //       </Tooltip>
  //     ),
  //     sortable: true,
  //   },
  //   {
  //     title: "FLKZ earning",
  //     dataIndex: "GTEarned",
  //     render: (text) => (
  //       <Tooltip
  //         message={`${formatCommaNumber(String(Number(text)))} FLKZ`}
  //         position="center"
  //         className="whitespace-nowrap"
  //       >
  //         <div>{`${shortenString(formatIntBalance(text as string), 10, true)} FLKZ`}</div>
  //       </Tooltip>
  //     ),
  //     sortable: true,
  //   },
  //   {
  //     title: "EP spending",
  //     dataIndex: "RTSpending",
  //     render: (text) => (
  //       <Tooltip
  //         message={`${formatCommaNumber(String(Number(text)))} EP`}
  //         position="center"
  //         className="whitespace-nowrap"
  //       >
  //         <div>{`${shortenString(formatIntBalance(text as string), 10, true)} EP`}</div>
  //       </Tooltip>
  //     ),
  //     sortable: true,
  //   },
  //   {
  //     title: "FLKZ spending",
  //     dataIndex: "GTSpending",
  //     render: (text) => (
  //       <Tooltip
  //         message={`${formatCommaNumber(String(Number(text)))} FLKZ`}
  //         position="center"
  //         className="whitespace-nowrap"
  //       >
  //         <div>{`${shortenString(formatIntBalance(text as string), 10, true)} FLKZ`}</div>
  //       </Tooltip>
  //     ),
  //     sortable: true,
  //   },
  // ];

  const handleSort = (field: string) => {
    dispatch(userActions.handleSort(field));
  };

  const handleChangePage = (page: number) => {
    dispatch(userActions.handleChangePage(page));
  };

  const handleChangeSize = (size: number) => {
    dispatch(userActions.handleChangeSize(size));
  };

  const handleChangeDate = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>, key: keyof IUserFilterParams) => {
      dispatch(
        userActions.setUserFilter({
          ...userFilter,
          [key]: e.target.value,
        })
      );
    },
    [dispatch, userFilter]
  );

  const handleBlurDate = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>, key: keyof IUserFilterParams, picker: TDatePicker) => {
      if (moment(e.target.value).valueOf() > picker.maxValue) {
        dispatch(
          userActions.setUserFilter({
            ...userFilter,
            [key]: picker.maxDate,
          })
        );
        return;
      }

      if (moment(e.target.value).valueOf() < picker.minValue) {
        dispatch(
          userActions.setUserFilter({
            ...userFilter,
            [key]: picker.minDate,
          })
        );
        return;
      }

      if (isNaN(moment(e.target.value).valueOf())) {
        dispatch(
          userActions.setUserFilter({
            ...userFilter,
            [key]: moment().format("YYYY-MM-DD"),
          })
        );
        return;
      }

      dispatch(
        userActions.setUserFilter({
          ...userFilter,
          [key]: e.target.value,
        })
      );
    },
    [dispatch, userFilter]
  );

  useEffect(() => {
    dispatch(getTopPlayers(userFilter));
  }, [dispatch, userFilter]);

  const renderFilterDate = () => (
    <div className="flex items-baseline justify-between mb-[21px] w-full gap-6">
      <div className="text-2xl text-[#171717]/90 font-bold whitespace-nowrap">Top Players</div>
      <div className="flex gap-x-5">
        <div className="relative flex items-center gap-x-2">
          <div>From</div>
          <Input
            type="date"
            className="input-sm input-border cursor-pointer input-date"
            value={userFilter.from}
            onChange={(e) => handleChangeDate(e, "from")}
            onBlur={(e) => handleBlurDate(e, "from", fromDatePicker)}
            min={fromDatePicker.minDate}
            max={fromDatePicker.maxDate}
          />
        </div>
        <div className="relative flex items-center gap-x-2">
          <div>To</div>
          <Input
            type="date"
            className="input-sm input-border cursor-pointer input-date"
            value={userFilter.to}
            onChange={(e) => handleChangeDate(e, "to")}
            onBlur={(e) => handleBlurDate(e, "to", toDatePicker)}
            min={toDatePicker.minDate}
            max={toDatePicker.maxDate}
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full grid">
      <Table
        columns={columns}
        data={topPlayers}
        filter={userFilter}
        additionalFilterComponent={renderFilterDate()}
        handleSort={handleSort}
        handleChangePage={handleChangePage}
        handleChangeItemPerPage={handleChangeSize}
      />
    </div>
  );
};

export default TopPlayerSection;
