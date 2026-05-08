import classNames from "classnames";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { NETWORK_DETAILS } from "../constants/networks";
import { WITHDRAW_STATUS } from "../features/activityTracking/userTrackingSlice";
import {
  TAsset,
  TClaimRequestData,
  claimRequestsActions,
  claimRequestsAsyncActions,
} from "../features/claim/claimSlice";
import { authorActions, authorAsyncActions } from "../features/content/author/authorSlice";
import { modalSliceActions } from "../features/modal/modal";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { convertWithdrawStatusWebtoonAuthor, formatIntBalance } from "../utils/format";
import { removeEmptyElementFromObj } from "../utils/utils";
import { Button } from "./bases/Button";
import Tooltip from "./bases/Tooltip";
import Table, { IColumn } from "./commons/Table";

const AuthorPaymentDetailComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const {
    filtersWebtoonAuthor: filters,
    requestsWebtoonAuthorList,
    statisticByAuthor,
  } = useAppSelector((state) => state.claim);
  const [isRefeshData, setIsRefeshData] = useState(false);

  const author = useAppSelector((state) => state.author.author);

  useEffect(() => {
    const id = Number(router.query.id);
    if (id) {
      dispatch(authorAsyncActions.getAuthorDetail(id));
    }
    return () => {
      dispatch(authorActions.clearAuthor());
    };
  }, [dispatch, router.query.id]);

  const handleClickApproveRequestBtn = useCallback(
    (request?: TClaimRequestData) => {
      if (!request) return;
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm-approve-claim-request-webtoon-author",
          propsState: {
            ...request,
            setIsRefeshData,
          },
        })
      );
    },
    [dispatch]
  );

  const handleClickRejectRequestBtn = useCallback(
    (request?: TClaimRequestData) => {
      if (!request) return;
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm-reject-claim-request-webtoon-author",
          propsState: {
            ...request,
            setIsRefeshData,
          },
        })
      );
    },
    [dispatch]
  );

  const renderLastColumnTable = useCallback((): IColumn<TClaimRequestData> => {
    return {
      title: "Payment status",
      width: "220px",
      render: (_text, item) => {
        if (item?.status === WITHDRAW_STATUS.PENDING) {
          return (
            <div className={classNames("flex flex-row justify-between gap-1")}>
              <Button
                className="btn btn-primary py-[10px] w-[88px] rounded-lg"
                onClick={() => handleClickApproveRequestBtn(item)}
              >
                Approve
              </Button>
              <Button
                className="btn btn-secondary py-[8px] w-[88px] rounded-lg"
                onClick={() => handleClickRejectRequestBtn(item)}
              >
                Reject
              </Button>
            </div>
          );
        } else {
          return (
            <div
              className={classNames(
                "rounded-lg text-sm text-center py-[7px] px-[35px]",
                item?.status === WITHDRAW_STATUS.APPROVED
                  ? "text-[#149709] bg-[#B8DEB5]"
                  : item?.status === WITHDRAW_STATUS.DONE
                    ? "text-[#0075FF] bg-[#CBE3FF]"
                    : "text-[#DC413A]/90 bg-[#DC413A]/10"
              )}
            >
              {convertWithdrawStatusWebtoonAuthor(String(item?.status))}
            </div>
          );
        }
      },
    };
  }, [handleClickApproveRequestBtn, handleClickRejectRequestBtn]);

  const columns: IColumn<TClaimRequestData>[] = [
    {
      title: "Network",
      dataIndex: "chainId",
      width: "15%",
      render: (text) => (text ? NETWORK_DETAILS[Number(text)]?.name : "-"),
    },
    {
      title: "Withdrawable FLKZ",
      dataIndex: "asset",
      sortable: false,
      render: (text) => {
        const { amount, tokenType } = text as TAsset;
        return (
          <Tooltip message={`${amount} ${tokenType}`} className="whitespace-nowrap">
            <div className="whitespace-nowrap">
              {amount} {tokenType}
            </div>
          </Tooltip>
        );
      },
      width: "10%",
    },
    {
      title: "Request Date",
      dataIndex: "time",
      sortable: false,
      render: (text) => (
        <div className="white">{moment(text as string).format("YYYY-MM-DD HH:mm:ss")}</div>
      ),
      width: "25%",
    },
    {
      title: "Requested Amount",
      dataIndex: "asset",
      sortable: false,
      render: (text) => {
        const { amount, tokenType } = text as TAsset;
        return (
          <Tooltip message={`${amount} ${tokenType}`} className="whitespace-nowrap">
            <div className="whitespace-nowrap">
              {amount} {tokenType}
            </div>
          </Tooltip>
        );
      },
      width: "10%",
    },
    {
      title: "Approved / Rejected Date",
      dataIndex: "approvedDate",
      sortable: false,
      render: (text) => (
        <div className="white">
          {text ? moment(text as string).format("YYYY-MM-DD HH:mm:ss") : ""}
        </div>
      ),
      width: "25%",
    },
    {
      title: "Withdrew Date",
      dataIndex: "withdrawDate",
      sortable: false,
      render: (text) => (
        <div className="white">
          {text ? moment(text as string).format("YYYY-MM-DD HH:mm:ss") : ""}
        </div>
      ),
      width: "25%",
    },
    renderLastColumnTable(),
  ];

  useEffect(() => {
    if (router.query.id) {
      dispatch(
        claimRequestsActions.handleChangeFilterWebtoonAuthor({
          ...filters,
          webtoonAuthorId: Number(router.query.id),
        })
      );

      const args = removeEmptyElementFromObj({
        page: filters.page,
        limit: filters.limit,
        webtoonAuthorId: Number(router.query.id),
      });

      delete args.total;
      dispatch(claimRequestsAsyncActions.fetchClaimRequestWebtoonAuthorList(args));
      setIsRefeshData(false);
    }
  }, [dispatch, filters.page, filters.limit, router.query.id, isRefeshData]);

  const handleChangeItemPerPage = useCallback(
    (size: number, page: number) => {
      dispatch(
        claimRequestsActions.handleChangeFilterWebtoonAuthor({
          ...filters,
          page,
          limit: size,
        })
      );
    },
    [filters, dispatch]
  );

  const handleChangePage = useCallback(
    (page: number) => {
      dispatch(
        claimRequestsActions.handleChangeFilterWebtoonAuthor({
          ...filters,
          page,
        })
      );
    },
    [dispatch, filters]
  );

  return (
    <div className="grid grid-cols-none grid-rows-[80px_60px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Contents {">"} Author Managements {">"} Payment Detail
      </div>
      <div className="relative pt-5 flex flex-col border-t gap-5">
        <div className="flex flex-rows items-end font-bold text-[#171717]/90 w-full text-[17px] pl-[15px]">
          {author?.name} / Total Revenue :{" "}
          {formatIntBalance(Number(statisticByAuthor.earningsGT), 4)} FLKZ (Withdrawable FLKZ :{" "}
          {formatIntBalance(
            Number(statisticByAuthor.earningsGT) - Number(statisticByAuthor.earnedGT),
            4
          )}{" "}
          FLKZ / Total Withdrew Amount : {formatIntBalance(Number(statisticByAuthor.earnedGT), 4)}{" "}
          FLKZ)
        </div>
        <div>
          <Table
            columns={columns}
            data={requestsWebtoonAuthorList}
            textNoDataSearch="No users found for this search"
            filter={filters}
            handleChangePage={handleChangePage}
            handleChangeItemPerPage={handleChangeItemPerPage}
            isRevertIndexNumber={true}
            isDisplayHeaderCenter={true}
            customDisplayData="flex flex-row items-center justify-center"
          />
        </div>
      </div>
    </div>
  );
};

export default AuthorPaymentDetailComponent;
