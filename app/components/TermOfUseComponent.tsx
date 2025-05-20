import classNames from "classnames";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import {
  ITermOfUse,
  termOfUseActions,
  termOfUseAsyncActions,
} from "../features/customerService/termOfUseSlice";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { capitalizeFirstLetter } from "../utils/utils";
import { Button } from "./bases/Button";
import Table, { IColumn } from "./commons/Table";

const TermOfUseComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { termOfUseList, bUpdating, bDeleting, loading } = useAppSelector(
    (state) => state.termOfUse,
  );

  const [listActiveCheckbox, setListActiveCheckbox] = useState<number[]>([]);

  const handleRedirectToDetailsPage = useCallback(
    (id: number | undefined) => {
      router.push(`/customer-service/term-of-use/details?termId=${id}`);
    },
    [router],
  );

  const handleRedirectToRegistrationPage = useCallback(
    (id: number | undefined) => {
      router.push(`/customer-service/term-of-use/registration?termId=${id}`);
    },
    [router],
  );

  const handleConfirmDeleteRecord = useCallback(async () => {
    dispatch(termOfUseActions.setLoading(true));
    await dispatch(termOfUseAsyncActions.deleteTermOfUse({ ids: listActiveCheckbox }));
    await dispatch(termOfUseAsyncActions.fetchTermOfUseList({ type: "term" }));
  }, [dispatch, listActiveCheckbox]);

  const handleClickDelete = useCallback(async () => {
    if (!listActiveCheckbox.length) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete failed",
          description: "Please select record you wanna delete",
          type: "danger",
        }),
      );
      return;
    }
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/confirm",
        content: "Are you sure you want to delete this record?",
        onActionHandler: () => handleConfirmDeleteRecord(),
        confirmText: "Delete",
        cancelText: "Cancel",
        customClassnameContent: "font-bold text-[#171717]",
      }),
    );
  }, [dispatch, handleConfirmDeleteRecord, listActiveCheckbox.length]);

  const handleClickPreview = useCallback(
    (dataEditor?: string, title?: string) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/preview-notification-modal",
          propsState: {
            description: dataEditor,
            title,
          },
        }),
      );
    },
    [dispatch],
  );

  const handleConfirmToggleStatus = useCallback(
    async (item: ITermOfUse) => {
      dispatch(termOfUseActions.setLoading(true));
      await dispatch(
        termOfUseAsyncActions.updateTermOfUse({
          ...item,
          status: item.status === "active" ? "inactive" : "active",
          type: "term",
        }),
      );
      await dispatch(termOfUseAsyncActions.fetchTermOfUseList({ type: "term" }));
    },
    [dispatch],
  );

  const handleClickToggleStatus = useCallback(
    async (item?: ITermOfUse) => {
      if (!item) return;
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: `Would you like to change the status to ${
            item.status === "active" ? "Inactive" : "Active"
          }?`,
          onActionHandler: () => handleConfirmToggleStatus(item),
          confirmText: "Yes",
          cancelText: "No",
          customClassnameContent: "font-bold text-[#171717]",
        }),
      );
    },
    [dispatch, handleConfirmToggleStatus],
  );

  const columns: IColumn<ITermOfUse>[] = [
    {
      title: "Title",
      dataIndex: "title",
      customHeaderTable: "max-w-[50%]",
      customWrapper: "flex justify-center",
      render: (text, item) => {
        if (!text) return "-";
        return (
          <div
            className="text-sky-600 cursor-pointer text-ellipsis whitespace-nowrap overflow-hidden max-w-[20vw]"
            title={text?.toString()}
            onClick={() => handleRedirectToDetailsPage(item?.id)}
          >
            {text}
          </div>
        );
      },
    },
    {
      title: "Unique Identifier Name",
      dataIndex: "uniqueIdentifierName",
      customHeaderTable: "max-w-[50%]",
      customWrapper: "flex justify-center",
      render: (text) => {
        if (!text) return "-";
        return (
          <div
            title={text?.toString()}
            className="text-ellipsis overflow-hidden whitespace-nowrap max-w-[15vw]"
          >
            {text}
          </div>
        );
      },
    },
    {
      title: "Name",
      dataIndex: "name",
      render: (text) => {
        if (!text) return "-";
        return <>{text}</>;
      },
    },
    {
      title: "Registered Date",
      dataIndex: "createdAt",
      render: (text) => {
        if (!text) return "-";
        return moment(String(text)).format("YYYY-MM-DD HH:mm:ss");
      },
    },
    {
      title: "View",
      render: (_text, item) => {
        return (
          <Button
            className="btn btn-primary btn-md px-6 bg-white text-[#000000] border-2 hover:bg-[#ebf5f4]"
            onClick={() => handleClickPreview(item?.content, item?.title)}
          >
            Preview
          </Button>
        );
      },
    },
    {
      title: "Edit",
      render: (_text, item) => {
        return (
          <Button
            className="btn btn-primary btn-md px-6 bg-white text-[#000000] border-2 hover:bg-[#ebf5f4]"
            onClick={() => handleRedirectToRegistrationPage(item?.id)}
          >
            Edit
          </Button>
        );
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (text, item) => {
        if (!text) return;
        return (
          <div
            className={classNames(
              "flex justify-center items-center btn-primary btn-md w-[90px] cursor-pointer",
              {
                "bg-sky-600 hover:bg-[#57a0f2]": text === "inactive",
              },
            )}
            onClick={() => handleClickToggleStatus(item)}
          >
            {capitalizeFirstLetter(String(text))}
          </div>
        );
      },
    },
  ];

  const handleChecked = useCallback(
    (listChecked: boolean[]) => {
      const listIdActive: number[] = [];
      listChecked.map((item, index) => {
        if (item === true) {
          listIdActive.push(termOfUseList[index].id);
        }
        return;
      });
      setListActiveCheckbox(listIdActive);
    },
    [termOfUseList],
  );

  useEffect(() => {
    dispatch(termOfUseActions.setLoading(true));
    dispatch(termOfUseAsyncActions.fetchTermOfUseList({ type: "term" }));
  }, [dispatch]);

  useEffect(() => {
    if (bDeleting === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete successfully",
          type: "success",
        }),
      );
      dispatch(termOfUseActions.resetMessageState());
    } else if (bDeleting === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete unsuccessfully",
          description: "Invalid config",
          type: "danger",
        }),
      );
      dispatch(termOfUseActions.resetMessageState());
    }

    if (bUpdating === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Update successfully",
          type: "success",
        }),
      );
      dispatch(termOfUseActions.resetMessageState());
    } else if (bUpdating === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Update unsuccessfully",
          description: "Invalid config",
          type: "danger",
        }),
      );
      dispatch(termOfUseActions.resetMessageState());
    }
  }, [dispatch, bDeleting, bUpdating]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_100px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Custemer Service {">"} Term of Use
      </div>
      <div className="relative flex flex-col border-t gap-5 pl-6 pt-3">
        <p className="font-bold text-[#171717]/90 w-full text-[18px] underline">Term of Use</p>
        <div className="relative gap-6 flex flex-row pl-6">
          <div className="active-route" />
          <p className="font-medium text-[#171717]/90 w-full text-[14px]">List</p>
        </div>
      </div>
      <div className="col-span-1 border-t">
        <Table
          displayCheckbox
          isRevertIndexNumber
          columns={columns}
          data={termOfUseList}
          isDisplayHeaderCenter
          customDisplayData="flex flex-row items-center justify-center"
          handleChecked={handleChecked}
          showPagination={false}
          loading={loading}
        />
        <div className="flex flex-row justify-start items-center gap-3">
          <Button
            className="btn btn-primary btn-md px-6 bg-sky-600 hover:bg-[#57a0f2]"
            onClick={() => handleRedirectToRegistrationPage(undefined)}
          >
            Publish
          </Button>
          <Button
            className="btn btn-primary btn-md px-6"
            onClick={handleClickDelete}
            disabled={!listActiveCheckbox.length}
          >
            Delete
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TermOfUseComponent;
