import classNames from "classnames";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo } from "react";
import questionAndAnswerAPI from "../features/customerService/questionAndAnswerAPI";
import {
  TDataListQuestion,
  TQuestionAndAnswerFilters,
  TResQuestion,
  TStatusQA,
  adminQuestionAndAnswerActions,
  adminQuestionAndAnswerAsyncActions,
} from "../features/customerService/questionAndAnswerSlice";
import { modalSliceActions } from "../features/modal/modal";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { Button } from "./bases/Button";
import SelectBox from "./bases/SelectBox";

import { TDatePicker } from "./UserActivityTrackingComponent";
import { Input } from "./bases/Input";
import SearchTerm from "./commons/SearchTerm";
import Table, { IColumn } from "./commons/Table";
import { otherStatAsyncActions } from "../features/configuration/otherStatSlice";
import { deFormatCommaNumber } from "../utils/number";
import { listLoginSNS } from "../constants/social";
import Tooltip from "./bases/Tooltip";
import { shortenString } from "../utils/format";

const typeOfSubmittedDateOptions = [
  {
    label: "Submitted Date",
    value: "submit_date",
  },
  {
    label: "Response Date",
    value: "response_date",
  },
];

const statusOption = [
  {
    label: "Status",
    value: "all",
  },
  {
    label: "Unanswered",
    value: "unanswered",
  },
  {
    label: "Pending",
    value: "pending",
  },
  {
    label: "Processing",
    value: "processing",
  },
  {
    label: "Complete",
    value: "complete",
  },
  {
    label: "Complete (Add)",
    value: "complete_add",
  },
  {
    label: "Automated Reply",
    value: "automated_reply",
  },
];

const searchByOptions = [
  {
    label: "Title",
    value: "title",
  },
  {
    label: "Description",
    value: "description",
  },
  {
    label: "Id",
    value: "id",
  },
  {
    label: "Handler",
    value: "handler",
  },
];

const typeOptions = [
  {
    label: "All",
    value: "all",
  },
  {
    label: "Read",
    value: "true",
  },
  {
    label: "Unread",
    value: "false",
  },
];

const priorityOrder: TStatusQA[] = [
  "unanswered",
  "pending",
  "processing",
  "complete",
  "complete_add",
  "automated_reply",
];

const QuestionAndAnswer = () => {
  const { filters, listQuestion, loading, currentPage, currentSize } = useAppSelector(
    (state) => state.adminQuestionAndAnswer,
  );
  const { otherStat } = useAppSelector((state) => state.otherStat);
  const dispatch = useAppDispatch();
  const router = useRouter();

  const handleClickQA = useCallback(
    (qaId: number, id: number, isHandler = false) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: isHandler ? "popup/list-admin-qa" : "popup/list-response-qa",
          qaId,
          userId: Number(id),
        }),
      );
    },
    [dispatch],
  );

  const renderStatus = useCallback((res: TResQuestion[] | undefined): TStatusQA => {
    if (!res || !res.length) return "unanswered";
    const arrStatus = res.map((item) => item.status);
    const status = arrStatus.sort((a, b) => priorityOrder.indexOf(a) - priorityOrder.indexOf(b))[0];
    return status;
  }, []);

  const renderColorStatus = useCallback((res: TResQuestion[] | undefined) => {
    const status = renderStatus(res);
    switch (status) {
      case "unanswered":
        return "#000";
      case "pending":
        return "#F361DC";
      case "processing":
        return "#FFBB00";
      case "complete":
        return "#FF0000";
      case "complete_add":
        return "#0054FF";
      case "automated_reply":
        return "#0054FF";
      default:
        break;
    }
  }, []);

  const handleClickEmail = useCallback(
    (email: string, userId: number | string) => {
      if (!email || !userId) return;
      router.push(
        `/user-management/member-list/member-details?email=${encodeURIComponent(
          String(email),
        )}&id=${userId}`,
      );
    },
    [router],
  );

  const columns: IColumn<TDataListQuestion>[] = [
    {
      title: "Submitted Date",
      dataIndex: "createdAt",
      sortable: false,
      customClassTd: "text-center",

      render: (text) => {
        return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "Response Date",
      dataIndex: "res",
      sortable: false,
      customClassTd: "text-center",
      render: (_, item) => {
        return (
          <div
          // className="cursor-pointer"
          // onClick={() => handleClickQA(Number(item?.id), item?.userId || -1)}
          >
            {item && item.res?.length > 0
              ? moment(String(item && item.res[0].createdAt)).format("YYYY-MM-DD HH:mm:ss")
              : "-"}
          </div>
        );
      },
    },
    {
      title: "",
      renderHeader: () => {
        return (
          <div className="w-fit mx-auto text-black">
            <SelectBox
              onChange={(value) => handleChangeType(value)}
              defaultValue={filters.isRead}
              options={typeOptions}
            />
          </div>
        );
      },
      dataIndex: "createdAt",
      sortable: false,
      customClassTd: "text-center",
      render: (_, item) => {
        return (
          <div
            className={classNames(
              "cursor-auto font-input w-[92px] px-3 h-fit py-[10px] rounded-lg capitalize mx-auto",
              item?.isRead ? "text-[#81BD00]" : "text-[#E36761]",
            )}
          >
            {item?.isRead ? "Read" : "Unread"}
          </div>
        );
      },
    },
    {
      title: "Status",
      sortable: false,
      customClassTd: "text-center",
      render: (_, item) => {
        return (
          <div
            style={{
              color: renderColorStatus(item?.res),
            }}
            className="capitalize"
          >
            {renderStatus(item?.res) === "complete_add"
              ? "Complete (Add)"
              : renderStatus(item?.res) === "automated_reply"
                ? "Automated Reply"
                : renderStatus(item?.res)}
          </div>
        );
      },
    },
    {
      title: "Response Check Time",
      dataIndex: "responseCheckTime",
      sortable: false,
      customClassTd: "text-center",
      render: (text) => {
        return <>{text ? moment(String(text)).format("YYYY-MM-DD HH:mm:ss") : "-"}</>;
      },
    },
    {
      title: "Title",
      dataIndex: "title",
      sortable: false,
      customClassTd: "text-center",
      customWrapper: "flex justify-center",
      render: (text, item) => {
        return (
          <div
            className="cursor-pointer text-ellipsis overflow-hidden whitespace-nowrap max-w-[15vw]"
            title={item?.title}
            onClick={() => {
              router.push(
                `/customer-service/question-answer/details?id=${item?.id}&page=${filters.page}&size=${filters.take}`,
              );
            }}
          >
            {item?.title}
          </div>
        );
      },
    },
    {
      title: "Attachments",
      dataIndex: "files",
      sortable: false,
      customClassTd: "text-center",
      render: (_, item) => {
        return <>{item && item.files ? "o" : "x"}</>;
      },
    },
    {
      title: "Handler",
      dataIndex: "userId",
      sortable: false,
      customClassTd: "text-center",
      render: (text, item) => {
        return (
          <div
          // className="cursor-pointer"
          // onClick={() => handleClickQA(Number(item?.id), item?.userId || -1, true)}
          >
            {(item && item.res?.length > 0 && item.res[0].admin.username) || "-"}
          </div>
        );
      },
    },
    {
      title: "ID",
      dataIndex: "user",
      sortable: false,
      customClassTd: "text-center",
      render: (user: any) => {
        if (!user) return "-";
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
                  user?.email ? 20 : 18,
                )}
              </div>
            </Tooltip>
          </div>
        );
      },
    },
    {
      title: "User Information",
      render: (text, item) => {
        return (
          <div className="flex justify-center">
            <Button
              className="btn btn-primary btn-md"
              onClick={() =>
                router.push(
                  `/user-management/member-list/member-details?email=${item?.user.email}&id=${item?.userId}`,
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

  const handleGetData = useCallback(
    async (currentPage = 0) => {
      dispatch(adminQuestionAndAnswerActions.handleSetLoading(true));
      const params = { ...filters };
      delete params.total;
      params.page = currentPage ? currentPage : params.page;
      params.take = currentSize ? currentSize : params.take;
      await dispatch(adminQuestionAndAnswerAsyncActions.fetchQuestionAndAnswer(params));
      dispatch(adminQuestionAndAnswerAsyncActions.fetchQuestionAndAnswerStatistics());
    },
    [dispatch, filters, currentSize],
  );

  const handleChangeFilters = useCallback(
    (value: string | number, key: keyof TQuestionAndAnswerFilters) => {
      dispatch(
        adminQuestionAndAnswerActions.handleChangeFilter({
          [key]: value,
        }),
      );
    },
    [dispatch],
  );

  const handleBlurInput = useCallback(
    (value: string | number, key: keyof TQuestionAndAnswerFilters) => {
      let datePicked = value;
      if (
        (key === "fromTime" || key === "toTime") &&
        moment(datePicked).valueOf() > moment().valueOf()
      ) {
        datePicked = moment().format("YYYY-MM-DD");
        dispatch(
          adminQuestionAndAnswerActions.handleChangeFilter({
            [key]: datePicked,
          }),
        );
      }
      if (
        (key === "fromTime" &&
          (!filters.toTime || moment(datePicked).valueOf() > moment(filters.toTime).valueOf())) ||
        (key === "toTime" && moment(datePicked).valueOf() < moment(filters.fromTime).valueOf())
      )
        dispatch(
          adminQuestionAndAnswerActions.handleChangeFilter({
            fromTime: String(datePicked),
            toTime: String(datePicked),
          }),
        );
    },
    [dispatch, filters],
  );

  const handleChangeType = useCallback(
    (value: string | number) => {
      handleChangeFilters(value, "isRead");
      handleChangeFilters(1, "page");
    },
    [handleChangeFilters],
  );

  const handleSearch = useCallback(() => {
    handleChangeFilters(1, "page");
    handleGetData();
  }, [handleGetData, handleChangeFilters]);

  const handleChangePages = useCallback(
    (value: number | string) => {
      handleChangeFilters(value, "page");
      dispatch(adminQuestionAndAnswerActions.setCurrentPage(+value));
    },
    [dispatch, handleChangeFilters],
  );

  const handleChangeSize = useCallback(
    (value: number | string) => {
      handleChangeFilters(value, "take");
      dispatch(adminQuestionAndAnswerActions.setCurrentSize(+value));
    },
    [dispatch, handleChangeFilters],
  );

  const fetchSuggestList = useCallback(async () => {
    try {
      const params = { ...filters };
      delete params.total;
      const res = await questionAndAnswerAPI.fetchQuestionAndAnswer(params);
      return {
        total: res.data.totalRow,
        data: res.data.data.map((item) => {
          switch (filters.searchType) {
            case "title":
              return item.title;
            case "description":
              return item.description;
            case "id":
              return item.user.email;
            case "handler":
              return item.res[0].admin.username;

            default:
              return null;
          }
        }),
      };
    } catch (error) {
      return null;
    }
  }, [filters]);

  const handleClickToggleAutoReply = useCallback(async () => {
    if (otherStat.qaAutoReplyStatus === "active") {
      await dispatch(
        otherStatAsyncActions.updateOtherStat({
          defaultReadTime: parseInt(deFormatCommaNumber(otherStat.defaultReadTime)),
          reduceTimePerFocus: parseFloat(deFormatCommaNumber(otherStat.reduceTimePerFocus)),
          // reduceTimePerFocus: parseInt(deFormatCommaNumber(otherStat.reduceTimePerFocus)),
          refillStaminCost: parseFloat(deFormatCommaNumber(otherStat.refillStaminCost)),
          increasePerTime: parseInt(deFormatCommaNumber(otherStat.increasePerTime)),
          intervalMinutes: parseInt(deFormatCommaNumber(otherStat.intervalMinutes)),
          refillHpCost: parseFloat(deFormatCommaNumber(otherStat.refillHpCost)),
          tokenRefillHp: otherStat.tokenRefillHp,
          fromNumberNft: parseInt(deFormatCommaNumber(otherStat.fromNumberNft)),
          rateDecayHp1: parseFloat(deFormatCommaNumber(otherStat.rateDecayHp1)),
          rateDecayHp2: parseFloat(deFormatCommaNumber(otherStat.rateDecayHp2)),
          rateDecayHp3: parseFloat(deFormatCommaNumber(otherStat.rateDecayHp3)),
          enduranceEffect: parseFloat(deFormatCommaNumber(otherStat.enduranceEffect)),
          defaultLuckRate: parseFloat(deFormatCommaNumber(otherStat.defaultLuckRate)),
          pointOfLuck: parseFloat(deFormatCommaNumber(otherStat.pointOfLuck)),
          qaAutoReplyContent: otherStat.qaAutoReplyContent,
          qaAutoReplyStatus: "inactive",
        }),
      );
      await dispatch(otherStatAsyncActions.fetchOtherStat());
    } else {
      dispatch(modalSliceActions.addToQueue({ type: "popup/automated-reply" }));
    }
  }, [dispatch, otherStat]);
  const handleClearData = useCallback(() => {
    dispatch(
      adminQuestionAndAnswerActions.resetState({
        currentPage: currentPage || 1,
        currentSize: currentSize || 20,
      }),
    );
  }, [dispatch, currentPage, currentSize]);

  useEffect(() => {
    handleGetData(currentPage);
  }, [filters.page, filters.take, filters.isRead, currentPage]);

  useEffect(() => {
    return () => {
      handleClearData();
      dispatch(otherStatAsyncActions.fetchOtherStat());
    };
  }, [dispatch]);

  return (
    <div className="h-full pb-7">
      <div className="grid grid-cols-none grid-rows-[80px_180px_1fr] h-full pb-7 px-9 mt-3">
        <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center border-b pb-3">
          Admin {">"} Customer Service {">"} 1:1 Q&A
        </div>
        <div>
          <div className="flex flex-row items-center justify-between mb-4">
            <h3 className="font-bold text-[#171717]/90 w-full text-[18px] pl-[24px] underline">
              Q&A List
            </h3>
          </div>
          <div className="flex gap-12 items-center px-[48px]">
            <SelectBox
              options={typeOfSubmittedDateOptions}
              customClassName="w-fit text-[14px]"
              defaultValue={filters.dateType}
              onChange={(value) => handleChangeFilters(value, "dateType")}
            />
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
          <div className="relative flex items-center px-[48px] mt-5 gap-8">
            <SelectBox
              options={statusOption}
              customClassName="w-full max-w-[316px] text-[14px]"
              defaultValue={filters.status}
              onChange={(value) => handleChangeFilters(value, "status")}
            />
            <SelectBox
              options={searchByOptions}
              customClassName="w-full max-w-[316px] text-[14px]"
              defaultValue={filters.searchType}
              onChange={(value) => handleChangeFilters(value, "searchType")}
            />
            <SearchTerm
              handleChangeInput={(value) => handleChangeFilters(value, "keyword")}
              placeHolder={filters.searchType}
              defaultValue={filters.keyword}
              callbackApi={fetchSuggestList}
              handleEnterSearch={handleGetData}
            />
            <Button
              onClick={handleSearch}
              className="btn-primary font-input px-3 py-[10px] rounded-lg"
            >
              Search
            </Button>
            <Button
              className={classNames("absolute font-input px-3 py-[10px] rounded-lg right-2", {
                "btn-primary": otherStat.qaAutoReplyStatus === "active",
                "btn-third": otherStat.qaAutoReplyStatus === "inactive",
              })}
              onClick={handleClickToggleAutoReply}
            >
              Automated Reply {otherStat.qaAutoReplyStatus === "active" ? "Off" : "On"}
            </Button>
          </div>
        </div>
        <div className="col-span-1 border-t">
          <Table
            displayTotal
            columns={columns}
            data={listQuestion}
            isQuery={!!filters.keyword}
            textNoDataSearch="No user account found for this search"
            handleChangePage={handleChangePages}
            filter={{ ...filters, size: filters.take }}
            handleChangeItemPerPage={handleChangeSize}
            // handleSort={handleSortTable}
            isDisplayHeaderCenter={true}
            isBorderForNo={false}
            isRevertIndexNumber={true}
            // displayCheckbox={true}
            // listBtnCheckbox={["Delete"]}
            loading={loading}
            propertiesCheckForActiveTr="isRead"
          />
        </div>
      </div>
    </div>
  );
};

export default QuestionAndAnswer;
