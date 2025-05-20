import classNames from "classnames";
import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import {
  IPrivacyPolicy,
  privacyPolicyActions,
  privacyPolicyAsyncActions,
} from "../features/customerService/privacyPolicySlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { capitalizeFirstLetter } from "../utils/utils";
import { Button } from "./bases/Button";
import Table, { IColumn } from "./commons/Table";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";

const PrivacyPolicyComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { privacyPolicyList, bDeleting, loading } = useAppSelector((state) => state.privacyPolicy);

  const [listActiveCheckbox, setListActiveCheckbox] = useState<number[]>([]);

  const handleRedirectToDetailsPage = useCallback(
    (id: number | undefined) => {
      router.push(`/customer-service/privacy-policy/details?privacyPolicyId=${id}`);
    },
    [router],
  );

  const handleRedirectToRegistrationPage = useCallback(
    (id: number | undefined) => {
      router.push(`/customer-service/privacy-policy/registration?privacyPolicyId=${id}`);
    },
    [router],
  );

  const handleConfirmedDelete = useCallback(async () => {
    dispatch(privacyPolicyActions.setLoading(true));
    await dispatch(privacyPolicyAsyncActions.deletePrivacyPolicy({ ids: listActiveCheckbox }));
    await dispatch(privacyPolicyAsyncActions.fetchPrivacyPolicyList({ type: "policy" }));
  }, [dispatch, listActiveCheckbox]);

  const handleClickDelete = useCallback(async () => {
    if (!listActiveCheckbox.length) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete failed",
          description: "Delete unsuccessfully",
          type: "danger",
        }),
      );
      return;
    }
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/confirm",
        content: "Are you sure you want to delete this record?",
        onActionHandler: () => handleConfirmedDelete(),
        confirmText: "Delete",
        cancelText: "Cancel",
        customClassnameContent: "font-bold text-[#171717]",
      }),
    );
  }, [dispatch, handleConfirmedDelete, listActiveCheckbox.length]);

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

  const handleConfirmedToggleStatus = useCallback(
    async (item?: IPrivacyPolicy) => {
      if (!item) return;
      dispatch(privacyPolicyActions.setLoading(true));
      await dispatch(
        privacyPolicyAsyncActions.updatePrivacyPolicy({
          ...item,
          status: item.status === "active" ? "inactive" : "active",
          type: "policy",
        }),
      );
      await dispatch(privacyPolicyAsyncActions.fetchPrivacyPolicyList({ type: "policy" }));
    },
    [dispatch],
  );

  const handleClickToggleStatus = useCallback(
    async (item?: IPrivacyPolicy) => {
      if (!item) return;
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: `Would you like to change the status to ${
            item.status === "active" ? "Inactive" : "Active"
          }?`,
          onActionHandler: () => handleConfirmedToggleStatus(item),
          confirmText: "Yes",
          cancelText: "No",
          customClassnameContent: "font-bold text-[#171717]",
        }),
      );
    },
    [dispatch, handleConfirmedToggleStatus],
  );

  const columns: IColumn<IPrivacyPolicy>[] = [
    {
      title: "Title",
      dataIndex: "title",
      customHeaderTable: "max-w-[50%]",
      customWrapper: "flex justify-center",
      render: (text, item) => {
        if (!text) return "-";
        return (
          <div
            title={text?.toString()}
            className="text-sky-600 cursor-pointer text-ellipsis overflow-hidden whitespace-nowrap max-w-[20vw]"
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
      render: (text, item) => {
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
          listIdActive.push(privacyPolicyList[index].id);
        }
        return;
      });
      setListActiveCheckbox(listIdActive);
    },
    [privacyPolicyList],
  );

  useEffect(() => {
    dispatch(privacyPolicyActions.setLoading(true));
    dispatch(privacyPolicyAsyncActions.fetchPrivacyPolicyList({ type: "policy" }));
  }, [dispatch]);

  useEffect(() => {
    if (bDeleting === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete successfully",
          type: "success",
        }),
      );
    } else if (bDeleting === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Delete unsuccessfully",
          description: "Invalid config",
          type: "danger",
        }),
      );
    }
    dispatch(privacyPolicyActions.resetDeleting());
  }, [dispatch, bDeleting]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_100px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Custemer Service {">"} Privacy Policy
      </div>
      <div className="relative flex flex-col border-t gap-5 pl-6 pt-3">
        <p className="font-bold text-[#171717]/90 w-full text-[18px] underline">Privacy Policy</p>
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
          data={privacyPolicyList}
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

export default PrivacyPolicyComponent;
