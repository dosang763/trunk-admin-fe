import React, { useCallback, useEffect, useState } from "react";
import FormWithEditor from "./commons/FormWithEditor";
import { Input } from "./bases/Input";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { modalSliceActions } from "../features/modal/modal";
import {
  adminNotificationsActions,
  adminNotificationsAsyncActions,
} from "../features/customerService/notificationsSlice";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { TNotificationsOptionsDetail } from "../features/customerService/notificationsAPI";
import { useProfileUser } from "../hooks/useProfileUser";
import DatePicker from "./commons/DatePicker";
import LoadingIcon from "./icons/LoadingIcon";
import moment from "moment";
import { removeEmptyElementFromObj } from "../utils/utils";

const NotificationIndividualRegistration = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useProfileUser();

  const { id } = router.query;
  const {
    bodyDetail,
    bUpdating,
    bAdding,
    notificationsDetail,
    userListId,
    listUserIdRegistrationIndividual,
  } = useAppSelector((state) => state.adminNotifications);
  const { control, getValues, reset, setValue, watch } = useForm({
    defaultValues: {
      name: bodyDetail.name || user.username || "",
      userNumber: userListId.length || 0,
      title: bodyDetail.title || "",
      date: "",
      status: bodyDetail.status || "active",
    },
  });
  const [isLoadingUserNumber, setLoadingUserNumber] = useState(!userListId.length);
  const [isLoading, setIsLoading] = useState(id && bodyDetail.id === -1);

  const handleChangeDate = useCallback(
    (value: string, key: string) => {
      dispatch(
        adminNotificationsActions.handleChangeOptionsDetail({
          [key]: value,
        }),
      );
    },
    [dispatch],
  );

  const handleShowPopupIndividual = useCallback(
    (id: number | string | undefined) => {
      const propsState = id
        ? {
            notificationId: id,
          }
        : {
            listUserIdData: listUserIdRegistrationIndividual,
          };
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/user-id-individual",
          propsState,
        }),
      );
      return;
    },
    [dispatch, listUserIdRegistrationIndividual],
  );

  const cols = [
    <FormWithEditor.Column
      title="User Number"
      item={
        <Controller
          name="userNumber"
          control={control}
          render={({ field }) =>
            // <Input {...field} className="input-border input-sm w-full" />
            isLoadingUserNumber ? (
              <div className="flex justify-center w-full">
                <div className="w-[15px] h-[17px] animate-spin">
                  <LoadingIcon />
                </div>
              </div>
            ) : (
              <div
                onClick={() => handleShowPopupIndividual(id as string)}
                className="w-full min-h-[24px] text-center cursor-pointer"
              >
                {field.value}
              </div>
            )
          }
        />
      }
      key="Name"
    />,
    <FormWithEditor.Column
      title="Title"
      item={
        <Controller
          name="title"
          control={control}
          render={({ field }) => <Input {...field} className="input-border input-sm w-full" />}
        />
      }
      key="Title"
    />,
    <FormWithEditor.Column
      title="Date"
      item={
        <Controller
          name="date"
          control={control}
          render={({ field }) => (
            <div className="flex justify-center">
              <DatePicker
                hasFromTo={true}
                hasArrow={false}
                handleChangeDate={handleChangeDate}
                handleBlurDate={handleChangeDate}
                from={bodyDetail.from}
                to={bodyDetail.to}
                customClass={"justify-start"}
                noValidateToCurrent={true}
                customStringBetweenDateInput="~"
              />
            </div>
          )}
        />
      }
      key="Title"
    />,
    <FormWithEditor.Column
      title="Status"
      item={
        <div className="flex justify-center gap-4">
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Input {...field} type="radio" value="active" checked={field.value === "active"} />
                <label>Active</label>
              </div>
            )}
          />
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <Input
                  {...field}
                  type="radio"
                  value="inactive"
                  checked={field.value === "inactive"}
                />
                <label>Inactive</label>
              </div>
            )}
          />
        </div>
      }
      key="Status"
    />,
  ];

  const handleResetFormData = useCallback(() => {
    reset();
    dispatch(adminNotificationsActions.resetBodyDetail());
  }, [dispatch, reset]);

  const onSubmit = useCallback(
    async (dataEditor: string) => {
      const [title] = getValues(["title"]);
      if (title) {
        const formValues = getValues();
        const { id } = bodyDetail;
        const body = removeEmptyElementFromObj({
          ...formValues,
          description: dataEditor,
          startTheActiveTime: bodyDetail.from ? bodyDetail.from : moment().format("YYYY-MM-DD"),
          endTheActiveTime: bodyDetail.to ? bodyDetail.to : moment().format("YYYY-MM-DD"),
          userIds: userListId,
        });
        if (id !== -1) {
          (body as TNotificationsOptionsDetail).id = id;
        }
        await dispatch(
          bodyDetail.id !== -1
            ? adminNotificationsAsyncActions.updateNotificationsDetail(body)
            : adminNotificationsAsyncActions.addNotifications(body),
        );
        handleResetFormData();
      }
    },
    [getValues, dispatch, bodyDetail, handleResetFormData, userListId],
  );

  const handlePreview = useCallback(
    (dataEditor: string) => {
      const [title] = getValues(["title"]);
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/preview-notification-modal",
          propsState: {
            description: dataEditor,
            title,
            createdAt: notificationsDetail.createdAt,
          },
        }),
      );
    },
    [dispatch, getValues, notificationsDetail.createdAt],
  );

  const setFormValues = useCallback(() => {
    const { userIds, title, status } = bodyDetail;
    setValue("userNumber", userIds?.length || 0);
    setValue("title", title);
    setValue("status", status);
  }, [bodyDetail, setValue]);

  const handleGetData = useCallback(async () => {
    const params = JSON.parse(localStorage.getItem("paramsList") || "{}");
    if (id && bodyDetail.id === -1) {
      const params = {
        id: +id,
      };
      await dispatch(adminNotificationsAsyncActions.fetchNotificationsDetail(params));
    } else if (!userListId.length && bodyDetail.id === -1 && params && !id) {
      setLoadingUserNumber(true);
      await dispatch(adminNotificationsAsyncActions.fetchListUserId(params));
    }
    setLoadingUserNumber(false);
  }, [id, dispatch, bodyDetail, userListId]);

  const handleCancel = useCallback(() => {
    dispatch(adminNotificationsActions.setCurrentType("individual"));
    dispatch(adminNotificationsActions.handleChangeFilter({ type: "individual" }));
    router.push("/customer-service/notifications");
    dispatch(adminNotificationsActions.resetBodyDetail());
  }, [router, dispatch]);

  useEffect(() => {
    setValue("userNumber", userListId.length);
  }, [userListId]);

  useEffect(() => {
    handleGetData();
  }, [id]);

  useEffect(() => {
    if (bodyDetail.id !== -1) {
      setFormValues();
      setIsLoading(false);
    } else {
      setValue("name", user.username || "");
    }
  }, [bodyDetail.id, user.username, setValue]);

  useEffect(() => {
    const message = bUpdating ? "Edit" : "Add";
    if (bUpdating === "fulfilled" || bAdding === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: `${message} successfully`,
          type: "success",
        }),
      );
      dispatch(adminNotificationsActions.setCurrentType("individual"));
      dispatch(adminNotificationsActions.handleChangeFilter({ type: "individual" }));
      router.push("/customer-service/notifications");
    } else if (bUpdating === "rejected" || bAdding === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: `${message} unsuccessfully`,
          description: "Invalid config",
          type: "danger",
        }),
      );
    }
    dispatch(
      message === "Edit"
        ? adminNotificationsActions.resetUpdating()
        : adminNotificationsActions.resetAdding(),
    );
  }, [bUpdating, bAdding, dispatch]);

  return (
    <div className="h-full pb-7">
      {isLoading ? (
        <div className="flex justify-center w-full h-full items-center">
          <div className="w-[35px] h-[37px] animate-spin">
            <LoadingIcon />
          </div>
        </div>
      ) : (
        <div className="h-full pb-7 px-9 mt-3">
          <div className="flex flex-row items-center justify-between mb-4">
            <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center border-b pb-3 w-full">
              Admin {">"} Customer Service {">"} Notifications {">"} Registration
            </div>
          </div>
          <div className="flex flex-row items-center justify-between mb-4">
            <h3 className="font-bold text-[#171717]/90 w-full text-[18px] underline">
              Announcement
            </h3>
          </div>
          <div className="mb-2 font-bold text-[#171717]/90 w-full text-[17px] pl-[15px] gap-16">
            {id ? "Edit" : "Create New"} Post
          </div>
          <FormWithEditor
            dataDescription={bodyDetail.description}
            onCancel={handleCancel}
            columns={cols}
            onPreview={handlePreview}
            onSubmit={onSubmit}
            isDisabledSubmitBtn={watch("title").trim().length <= 0}
          />
        </div>
      )}
    </div>
  );
};

export default NotificationIndividualRegistration;
