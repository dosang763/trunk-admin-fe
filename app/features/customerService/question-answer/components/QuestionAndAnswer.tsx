import classNames from "classnames";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import {
  adminQuestionAndAnswerActions,
  TDataListQuestion,
  TResQuestion,
  TStatusQA,
} from "../questionAndAnswerSlice";
import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import Table, { IColumn } from "@/app/components/commons/Table";
import SelectBox from "@/app/components/bases/SelectBox";
import { listLoginSNS } from "@/app/constants/social";
import Tooltip from "@/app/components/bases/Tooltip";
import { shortenString } from "@/app/utils/format";
import { Button } from "@/app/components/bases/Button";
import { otherStatAsyncActions } from "../../../configuration/otherStatSlice";
import { priorityOrder, typeOptions } from "../helper";
import SearchFilters from "./SearchFilters";
import useQuestionAndAnswer from "../useQuestionAndAnswer";

const QuestionAndAnswer = () => {
  const {
    filters,
    listQuestion,
    loading,
    currentPage,
    currentSize,
    updateFilter,
    fetchQuestionAndAnswer,
  } = useQuestionAndAnswer();
  const { otherStat } = useAppSelector((state) => state.otherStat);
  const dispatch = useAppDispatch();
  const router = useRouter();

  const renderStatus = useCallback((res: TResQuestion[] | undefined): TStatusQA => {
    if (!res || !res.length) return "unanswered";
    const arrStatus = res.map((item) => item.status);
    const status = arrStatus.sort((a, b) => priorityOrder.indexOf(a) - priorityOrder.indexOf(b))[0];
    return status;
  }, []);

  console.log(listQuestion, filters);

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
          String(email)
        )}&id=${userId}`
      );
    },
    [router]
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
              item?.isRead ? "text-[#81BD00]" : "text-[#E36761]"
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
                `/customer-service/question-answer/details?id=${item?.id}&page=${filters.page}&size=${filters.take}`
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
                  user?.email ? 20 : 18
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
                  `/user-management/member-list/member-details?email=${item?.user.email}&id=${item?.userId}`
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

  // const handleGetData = useCallback(
  //   async (currentPage = 0) => {
  //     dispatch(adminQuestionAndAnswerActions.handleSetLoading(true));
  //     const params = { ...filters };
  //     delete params.total;
  //     params.page = currentPage ? currentPage : params.page;
  //     params.take = currentSize ? currentSize : params.take;
  //     await dispatch(adminQuestionAndAnswerAsyncActions.fetchQuestionAndAnswer(params));
  //     dispatch(adminQuestionAndAnswerAsyncActions.fetchQuestionAndAnswerStatistics());
  //   },
  //   [dispatch, filters, currentSize]
  // );

  const handleChangeType = useCallback(
    (value: string | number) => {
      updateFilter({ isRead: value as string, page: 1 });
    },
    [updateFilter]
  );

  const handleChangePages = useCallback(
    (value: number | string) => {
      updateFilter({ page: value as number });
      dispatch(adminQuestionAndAnswerActions.setCurrentPage(+value));
    },
    [dispatch, updateFilter]
  );

  const handleChangeSize = useCallback(
    (value: number | string) => {
      updateFilter({ take: value as number });
      dispatch(adminQuestionAndAnswerActions.setCurrentSize(+value));
    },
    [dispatch, updateFilter]
  );

  const handleClickToggleAutoReply = useCallback(async () => {
    // if (otherStat.qaAutoReplyStatus === "active") {
    //   await dispatch(
    //     otherStatAsyncActions.updateOtherStat({
    //       defaultReadTime: parseInt(deFormatCommaNumber(otherStat.defaultReadTime)),
    //       reduceTimePerFocus: parseFloat(deFormatCommaNumber(otherStat.reduceTimePerFocus)),
    //       // reduceTimePerFocus: parseInt(deFormatCommaNumber(otherStat.reduceTimePerFocus)),
    //       refillStaminCost: parseFloat(deFormatCommaNumber(otherStat.refillStaminCost)),
    //       increasePerTime: parseInt(deFormatCommaNumber(otherStat.increasePerTime)),
    //       intervalMinutes: parseInt(deFormatCommaNumber(otherStat.intervalMinutes)),
    //       refillHpCost: parseFloat(deFormatCommaNumber(otherStat.refillHpCost)),
    //       tokenRefillHp: otherStat.tokenRefillHp,
    //       fromNumberNft: parseInt(deFormatCommaNumber(otherStat.fromNumberNft)),
    //       rateDecayHp1: parseFloat(deFormatCommaNumber(otherStat.rateDecayHp1)),
    //       rateDecayHp2: parseFloat(deFormatCommaNumber(otherStat.rateDecayHp2)),
    //       rateDecayHp3: parseFloat(deFormatCommaNumber(otherStat.rateDecayHp3)),
    //       enduranceEffect: parseFloat(deFormatCommaNumber(otherStat.enduranceEffect)),
    //       defaultLuckRate: parseFloat(deFormatCommaNumber(otherStat.defaultLuckRate)),
    //       pointOfLuck: parseFloat(deFormatCommaNumber(otherStat.pointOfLuck)),
    //       qaAutoReplyContent: otherStat.qaAutoReplyContent,
    //       qaAutoReplyStatus: "inactive",
    //     })
    //   );
    //   await dispatch(otherStatAsyncActions.fetchOtherStat());
    // } else {
    //   dispatch(modalSliceActions.addToQueue({ type: "popup/automated-reply" }));
    // }
  }, [dispatch, otherStat]);
  const handleClearData = useCallback(() => {
    dispatch(
      adminQuestionAndAnswerActions.resetState({
        currentPage: currentPage || 1,
        currentSize: currentSize || 20,
      })
    );
  }, [dispatch, currentPage, currentSize]);

  useEffect(() => {
    fetchQuestionAndAnswer();
  }, []);

  useEffect(() => {
    return () => {
      handleClearData();
      dispatch(otherStatAsyncActions.fetchOtherStat());
    };
  }, [dispatch]);

  return (
    <div className="h-full pb-7">
      <div className="grid grid-cols-none grid-rows-[80px_180px_1fr] h-full pb-7 px-9 mt-3 overflow-auto">
        <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center border-b pb-3">
          Admin {">"} Customer Service {">"} 1:1 Q&A
        </div>
        <SearchFilters />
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
            isDisplayHeaderCenter={true}
            isBorderForNo={false}
            isRevertIndexNumber={true}
            loading={loading}
            propertiesCheckForActiveTr="isRead"
          />
        </div>
      </div>
    </div>
  );
};

export default QuestionAndAnswer;
