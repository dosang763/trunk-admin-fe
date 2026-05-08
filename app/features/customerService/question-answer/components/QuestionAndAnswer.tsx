import AppTextWithTooltip from "@/app/components/bases/AppTextWithTooltip";
import { Button } from "@/app/components/bases/Button";
import SelectBox from "@/app/components/bases/SelectBox";
import Table, { IColumn } from "@/app/components/commons/Table";
import { listLoginSNS } from "@/app/constants/social";
import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { formatDate, formatDateByTimestamp } from "@/app/utils/formatDate";
import { convertPresenceToOX } from "@/app/utils/format";
import classNames from "classnames";
import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import { otherStatAsyncActions } from "../../../configuration/otherStatSlice";
import { typeOptions } from "../helper";
import {
  adminQuestionAndAnswerActions,
  TDataListQuestion,
  TResQuestion,
  TStatusQA,
} from "../questionAndAnswerSlice";
import useQuestionAndAnswer from "../useQuestionAndAnswer";
import SearchFilters from "./SearchFilters";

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
    // const arrStatus = res.map((item) => item.status);
    // const status = arrStatus.sort((a, b) => priorityOrder.indexOf(a) - priorityOrder.indexOf(b))[0];
    // return status;
    // Use the latest response's status by createdAt
    const latest = [...res].sort(
      (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )[res.length - 1];
    return latest.status;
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
      case "automatedReply":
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
        return formatDate(`${text}`, "YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "Response Date",
      dataIndex: "AdminResponseTime",
      sortable: false,
      customClassTd: "text-center",
      render: (_, item) => {
        return (
          <div>
            {item?.AdminResponseTime
              ? formatDateByTimestamp(Number(item?.AdminResponseTime) / 1000, "YYYY-MM-DD HH:mm:ss")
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
              color: renderColorStatus(item?.responses),
            }}
            className="capitalize"
          >
            {renderStatus(item?.responses) === "complete_add"
              ? "Complete (Add)"
              : renderStatus(item?.responses) === "automatedReply"
              ? "Automated Reply"
              : renderStatus(item?.responses)}
          </div>
        );
      },
    },
    {
      title: "Response Check Time",
      dataIndex: "responseTimeUserRead",
      sortable: false,
      customClassTd: "text-center",
      render: (text) => {
        return (
          <>{text ? formatDateByTimestamp(Number(text) / 1000, "YYYY-MM-DD HH:mm:ss") : "-"}</>
        );
      },
    },
    {
      title: "Title",
      dataIndex: "subject",
      sortable: false,
      customClassTd: "text-center",
      customWrapper: "flex justify-center",
      render: (text, item) => {
        return (
          <div className="text-sky-600 max-w-[300px]">
            <AppTextWithTooltip className="cursor-pointer" text={item?.subject}>
              <span
                onClick={() => {
                  router.push(
                    `/customer-service/question-answer/details?id=${item?.id}&page=${filters.page}&size=${filters.limit}`
                  );
                }}
              >
                {item?.subject}
              </span>
            </AppTextWithTooltip>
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
        // Use common converter for presence display (o/x)
        return <>{convertPresenceToOX(item?.files)}</>;
      },
    },
    {
      title: "Handler",
      dataIndex: "assignedAdmin",
      sortable: false,
      customClassTd: "text-center",
      render: (text, item) => {
        return (
          <div
          // className="cursor-pointer"
          // onClick={() => handleClickQA(Number(item?.id), item?.userId || -1, true)}
          >
            {(item && item.assignedAdmin?.username) || "-"}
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
          <div className="flex flex-row items-center justify-center gap-[5px]">
            <div className="w-[27px] h-[27px] flex-shrink-0 flex justify-center items-center">
              {user?.signUpMethod && (
                <div className={listLoginSNS.find((ele) => ele.type === user?.signUpMethod)?.class}>
                  {listLoginSNS.find((ele) => ele.type === user?.signUpMethod)?.icon}
                </div>
              )}
            </div>
            {/* <Tooltip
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
            </Tooltip> */}
            <AppTextWithTooltip
              text={(user?.email as string) || (user?.social?.socialId as string)}
            >
              {(user?.email as string) || (user?.social?.socialId as string)}
            </AppTextWithTooltip>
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
                  `/user-management/member-list/member-details?email=${item?.user.email}&id=${item?.user?.id}`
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
  const handleChangeType = useCallback(
    (value: string | number) => {
      fetchQuestionAndAnswer({ isRead: value as string, page: 1 });
      updateFilter({ isRead: value as string });
    },
    [fetchQuestionAndAnswer]
  );

  const handleChangePages = useCallback(
    (value: number | string) => {
      updateFilter({ page: value as number });
      fetchQuestionAndAnswer({ page: value as number });
    },
    [fetchQuestionAndAnswer, updateFilter]
  );

  const handleChangeSize = useCallback(
    (value: number | string) => {
      localStorage.setItem("questionAnswerPageSize", value.toString());
      updateFilter({ limit: value as number, page: 1 });
      dispatch(adminQuestionAndAnswerActions.setCurrentSize(+value));
      fetchQuestionAndAnswer({ limit: value as number, page: 1 });
    },
    [dispatch, updateFilter, fetchQuestionAndAnswer]
  );

  useEffect(() => {
    const savedPageSize = localStorage.getItem("questionAnswerPageSize");
    if (savedPageSize) {
      updateFilter({ limit: parseInt(savedPageSize), page: 1 });
      fetchQuestionAndAnswer({ limit: parseInt(savedPageSize), page: 1 });
    }
  }, []);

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

  useEffect(() => {
    const savedPageSize = localStorage.getItem("questionAnswerPageSize");
    if (savedPageSize) {
      updateFilter({ limit: parseInt(savedPageSize), page: 1 });
      fetchQuestionAndAnswer({ limit: parseInt(savedPageSize), page: 1 });
    }
  }, []);

  return (
    <div className="h-full pb-7">
      <div className="flex flex-col gap-5 h-full pb-7 px-9 mt-3 overflow-auto">
        <div className="text-[28px] leading-10 font-bold text-[#171717]/90 border-b pb-3">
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
            filter={{ ...filters, size: filters.limit }}
            handleChangeItemPerPage={handleChangeSize}
            isDisplayHeaderCenter={true}
            isBorderForNo={false}
            displayIndexNumber={true}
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
