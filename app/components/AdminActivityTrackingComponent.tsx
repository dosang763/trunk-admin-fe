import moment from "moment";
import { useCallback, useEffect, useMemo } from "react";
import {
  adminActivityAsyncActions,
  adminActivityTracingActions,
  TAdminActivityFilters,
  TTypeAdminActivity,
} from "../features/activityTracking/adminTrackingSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import useDebounce from "../hooks/useDebounce";
import { formatIntBalance } from "../utils/format";
import { removeEmptyElementFromObj } from "../utils/utils";
import { Input } from "./bases/Input";
import SystemHeader from "./commons/PageHeader";
import Pagination from "./commons/Pagination";
import FolderIcon from "./icons/FolderIcon";

const tabOptions = [
  {
    label: "Swap",
    value: "swap",
  },
];

type TDatePicker = {
  minValue: number;
  minDate: string;
  maxValue: number;
  maxDate: string;
};

const AdminActivityTrackingComponent = () => {
  const dispatch = useAppDispatch();
  const { filters, headerTab, swapList, total } = useAppSelector(
    (state) => state.adminActivityTracking,
  );

  const fromDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment("0000-01-01").valueOf(),
      minDate: moment("0000-01-01").format("YYYY-MM-DD"),
      maxValue: moment(filters.to).valueOf(),
      maxDate: moment(filters.to).format("YYYY-MM-DD"),
    };
  }, [filters]);

  const toDatePicker: TDatePicker = useMemo(() => {
    return {
      minValue: moment(filters.from).valueOf(),
      minDate: moment(filters.from).format("YYYY-MM-DD"),
      maxValue: moment().valueOf(),
      maxDate: moment().format("YYYY-MM-DD"),
    };
  }, [filters]);

  const handleClickChangeHeaderTab = useCallback(
    (tab: string) => {
      if (tab === headerTab) return;
      dispatch(adminActivityTracingActions.changeHeaderTab({ tab: tab as TTypeAdminActivity }));
    },
    [dispatch, headerTab],
  );

  const handleChangeDate = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>, key: keyof TAdminActivityFilters) => {
      dispatch(
        adminActivityTracingActions.handleChangeFilter({
          ...filters,
          [key]: e.target.value,
        }),
      );
    },
    [dispatch, filters],
  );

  const handleBlurDate = useCallback(
    (
      e: React.ChangeEvent<HTMLInputElement>,
      key: keyof TAdminActivityFilters,
      picker: TDatePicker,
    ) => {
      if (moment(e.target.value).valueOf() > picker.maxValue) {
        dispatch(
          adminActivityTracingActions.handleChangeFilter({
            ...filters,
            [key]: picker.maxDate,
          }),
        );
        return;
      }

      if (moment(e.target.value).valueOf() < picker.minValue) {
        dispatch(
          adminActivityTracingActions.handleChangeFilter({
            ...filters,
            [key]: picker.minDate,
          }),
        );
        return;
      }

      if (isNaN(moment(e.target.value).valueOf())) {
        dispatch(
          adminActivityTracingActions.handleChangeFilter({
            ...filters,
            [key]: moment().format("YYYY-MM-DD"),
          }),
        );
        return;
      }

      dispatch(
        adminActivityTracingActions.handleChangeFilter({
          ...filters,
          [key]: e.target.value,
        }),
      );
    },
    [dispatch, filters],
  );

  const paramsQuery = useMemo(() => {
    return removeEmptyElementFromObj({
      page: filters.page,
      limit: filters.limit,
      type: headerTab,
      from: filters.from,
      to: filters.to,
    });
  }, [filters.from, filters.page, filters.limit, filters.to, headerTab]);

  const paramsDebounce = useDebounce(paramsQuery, 400);

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(
        adminActivityTracingActions.handleChangeFilter({
          ...filters,
          page,
        }),
      );
    },
    [dispatch, filters],
  );

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      dispatch(
        adminActivityTracingActions.handleChangeFilter({
          ...filters,
          page,
          limit: size,
        }),
      );
    },
    [filters, dispatch],
  );

  useEffect(() => {
    dispatch(adminActivityAsyncActions.fetchAdminActivityTrackingList(paramsDebounce));
  }, [dispatch, paramsDebounce]);

  return (
    <div className="grid grid-cols-none grid-rows-[120px_60px_1fr] h-full pb-7">
      <SystemHeader
        tab={headerTab}
        onSetTab={handleClickChangeHeaderTab}
        tabOptions={tabOptions}
        pageTitle="Admin's Activity Tracking"
      />
      <div className="px-9">
        <div className="mt-4 flex justify-end">
          <div className="flex gap-x-5 text-right">
            <div className="relative flex items-center gap-x-2">
              <div>From</div>
              <Input
                type="date"
                className="input-sm input-border cursor-pointer input-date"
                value={filters.from}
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
                value={filters.to}
                onChange={(e) => handleChangeDate(e, "to")}
                onBlur={(e) => handleBlurDate(e, "to", toDatePicker)}
                min={toDatePicker.minDate}
                max={toDatePicker.maxDate}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="px-11 py-4">
        <div className="mb-[38px]">
          <div className="flex w-full border-[1px] border-[#e5e7eb] border-b-0 bg-[#171717]/[0.03] rounded-tl-[9px] rounded-tr-[9px] text-[#171717]/50 font-bold">
            <div className="px-4 pt-3.5 pb-2 text-[14px] flex-1">No</div>
            <div className="px-4 pt-3.5 pb-2 text-[14px] flex-[2] text-center">Date</div>
            <div className="px-4 pt-3.5 pb-2 text-[14px] flex-[3] text-center">Description</div>
            <div className="px-4 pt-3.5 pb-2 text-[14px] flex-1 text-center">Admin</div>
          </div>
          <div className="border border-[#e5e7eb] border-t-0 rounded-bl-[9px] rounded-br-[9px]">
            {swapList.length > 0 ? (
              swapList.map((config, index) => (
                <>
                  <div className="flex w-full border-b last:border-b-0 text-[#171717]/90">
                    <div className="px-4 py-[19px] flex-1">
                      {(filters?.page - 1) * (filters.limit || 10) + index + 1 < 10
                        ? `0${(filters?.page - 1) * (filters.limit || 10) + index + 1}`
                        : `${(filters?.page - 1) * (filters.limit || 10) + index + 1}`}
                    </div>
                    <div className="px-4 py-[19px] flex-[2] text-center whitespace-nowrap">
                      {moment(config.createdAt).format("YYYY-MM-DD HH:mm:ss")}
                    </div>
                    <div className="px-4 py-[19px] flex-[3] flex flex-col">
                      <div className="whitespace-nowrap">
                        Swap fee rate: {config.oldSwapRate} % {"-->"}{" "}
                        {config.swapRate && !config.deletedAt ? `${config.swapRate} %` : "---"}
                      </div>
                      <div className="whitespace-nowrap">
                        Exchange Rate rate: {config.oldExchangeRate} % {"-->"}{" "}
                        {config.exchangeRate && !config.deletedAt
                          ? `${config.exchangeRate} %`
                          : "---"}
                      </div>
                      <div className="whitespace-nowrap">
                        FLKZ injection for each pool: {formatIntBalance(config.oldValueOfInjection)}{" "}
                        FLKZ {"-->"}{" "}
                        {config.valueOfInjection && !config.deletedAt
                          ? `${formatIntBalance(config.valueOfInjection)} FLKZ`
                          : "---"}
                      </div>
                      <div className="whitespace-nowrap">
                        Next applying date: {moment(config.time).format("YYYY/MM/DD HH:mm:ss")}
                        {config.deletedAt && <>{" --> ---"}</>}
                      </div>
                    </div>
                    <div className="px-4 py-[19px] flex-1 text-center">{config.admin.username}</div>
                  </div>
                </>
              ))
            ) : (
              <div className="px-4 py-[63.5px]">
                <div className="flex flex-col justify-center items-center">
                  <FolderIcon className="w-[129px]" />
                  <div className="mt-3 text-[#171717]/30 text-sm font-normal">No Data</div>
                </div>
              </div>
            )}
          </div>
        </div>
        {swapList.length > 0 && (
          <Pagination
            currentPage={filters.page}
            totalItems={total}
            itemPerPage={filters.limit}
            onChangePage={handleChangePage}
            onChangeItemPerPage={handleChangeItemPerPage}
          />
        )}
      </div>
    </div>
  );
};

export default AdminActivityTrackingComponent;
