import React, { useCallback, useEffect } from "react";
import AuthorRegistrationForm, { RegistrationForm } from "./AuthorRegistrationForm";
import authorApi from "../features/content/author/authorApi";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import {
  AuthorEditLogs,
  AuthorRegistrationRequest,
  EWebtoonAuthorsEditLogsCategory,
} from "../features/content/author/authorType";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useRouter } from "next/router";
import { authorActions, authorAsyncActions } from "../features/content/author/authorSlice";
import { removeEmptyElementFromObj } from "../utils/utils";
import Table, { IColumn } from "./commons/Table";
import Tooltip from "./bases/Tooltip";
import moment from "moment";
import { listLoginSNS } from "../constants/social";
import { shortenString } from "../utils/format";

const AuthorEditComponent = () => {
  const router = useRouter();
  const { authorId } = router.query;
  const dispatch = useAppDispatch();
  const { author, authorEditLogs } = useAppSelector((state) => state.author);
  const onSubmit = useCallback(
    async (data: RegistrationForm) => {
      try {
        const params: AuthorRegistrationRequest = {
          ...data,
          userId: Number(data.userId),
        };
        const transformFilter = removeEmptyElementFromObj(params);
        const res = await authorApi.updateAuthor({
          id: Number(authorId),
          ...transformFilter,
        });
        if (res.status === 200) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Update Author Successfully!",
              type: "success",
            }),
          );
          router.back();
        }
      } catch (err: any) {
        dispatch(
          toastMessageActions.addToastMessage({
            title:
              err?.response?.data?.type === "webtoon-author/existed"
                ? "The name is exist. Please take another name"
                : err?.response?.data?.type ===
                    "webtoon-author/user-is-already-registered-with-another-author"
                  ? "User is already registered with another author"
                  : "Create Author Failed",
            type: "danger",
          }),
        );
      }
    },
    [authorId, dispatch, router],
  );

  useEffect(() => {
    if (authorId) {
      dispatch(authorAsyncActions.getAuthorDetail(Number(authorId)));
      dispatch(authorAsyncActions.getAuthorEditLogs(Number(authorId)));
    }
    return () => {
      dispatch(authorActions.clearAuthor());
    };
  }, [authorId, dispatch]);

  const renderUserInfo = (user: any) => {
    if (!user) return "-";
    return (
      <div className="flex flex-row items-center gap-2">
        {user?.social && (
          <div className="w-[27px] h-[27px]">
            <div className={listLoginSNS.find((ele) => ele.type === user?.social?.type)?.class}>
              {listLoginSNS.find((ele) => ele.type === user?.social?.type)?.icon}
            </div>
          </div>
        )}
        <Tooltip
          message={(user?.email as string) || (user?.social?.socialId as string)}
          position="center"
        >
          <div>{shortenString((user?.email as string) || (user?.social?.socialId as string))}</div>
        </Tooltip>
      </div>
    );
  };

  const columns: Array<IColumn<AuthorEditLogs>> = [
    {
      title: "Date of Revise",
      dataIndex: "createdAt",
      width: "100px",
      render: (_, item) => <>{moment(item?.createdAt).format("YYYY.MM.DD HH:mm")}</>,
    },
    {
      title: "Category",
      dataIndex: "category",
      width: "100px",
      render: (text) => (
        <>
          {text === EWebtoonAuthorsEditLogsCategory.ADDRESS ? "Wallet Address" : "TOO3 Linked Id"}
        </>
      ),
    },
    {
      title: "Revised Details",
      width: "300px",
      render: (_, item) => {
        if (item?.category === EWebtoonAuthorsEditLogsCategory.ADDRESS) {
          return (
            <div>
              <div>{item.oldAddress || "-"}</div>
              <div>→</div>
              <div>{item.newAddress || "-"}</div>
            </div>
          );
        } else {
          return (
            <div className="flex items-center justify-center gap-2">
              <div>{renderUserInfo(item?.oldUser)}</div>
              <div>{"→"}</div>
              <div>{renderUserInfo(item?.newUser)}</div>
            </div>
          );
        }
      },
    },
    {
      title: "Revised Admin ID",
      width: "100px",
      render: (_, item) => <>{item?.admin.username}</>,
    },
  ];

  return (
    <div className="grid grid-cols-none grid-rows-[80px_1fr] pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Contents {">"} Genre Managements {">"} Edit Authors Info
      </div>
      <AuthorRegistrationForm onSubmit={onSubmit} author={author} />
      {authorEditLogs.length > 0 && (
        <div className="mt-20">
          <div className="text-[20px] font-bold ml-4">Revise Log</div>
          <Table
            columns={columns}
            data={authorEditLogs}
            customClassForWrapper="overflow-x-auto"
            isDisplayHeaderCenter={true}
            customDisplayData="text-center"
            displayIndexNumber={false}
            showPagination={false}
          />
        </div>
      )}
    </div>
  );
};

export default AuthorEditComponent;
