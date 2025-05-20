import React, { useCallback, useEffect } from "react";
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
import {
  TNotificationsBody,
  TNotificationsOptionsDetail,
} from "../features/customerService/notificationsAPI";
import { useProfileUser } from "../hooks/useProfileUser";

const NotificationRegistration = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useProfileUser();

  const { id } = router.query;
  const { bodyDetail, bUpdating, bAdding, notificationsDetail, filters } = useAppSelector(
    (state) => state.adminNotifications,
  );
  const { control, getValues, reset, setValue, watch } = useForm({
    defaultValues: {
      name: bodyDetail.name || user.username || "",
      title: bodyDetail.title || "",
      status: bodyDetail.status || "active",
    },
  });
  const cols = [
    <FormWithEditor.Column
      title="Name"
      item={
        <Controller
          name="name"
          control={control}
          render={({ field }) => (
            // <Input {...field} className="input-border input-sm w-full" />
            <div className="w-full min-h-[24px] text-center">{field.value}</div>
          )}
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
        const body: TNotificationsOptionsDetail | TNotificationsBody = {
          ...formValues,
          description: dataEditor,
        };
        if (id !== -1) {
          (body as TNotificationsOptionsDetail).id = id;
        }
        await dispatch(
          bodyDetail.id !== -1
            ? adminNotificationsAsyncActions.updateNotificationsDetail(
                body as TNotificationsOptionsDetail,
              )
            : adminNotificationsAsyncActions.addNotifications(body),
        );
        handleResetFormData();
      }
    },
    [getValues, dispatch, bodyDetail, handleResetFormData],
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
    const { name, title, status } = bodyDetail;
    setValue("name", name || "");
    setValue("title", title);
    setValue("status", status);
  }, [bodyDetail, setValue]);

  const handleGetData = useCallback(async () => {
    if (id && bodyDetail.id === -1) {
      const params = {
        id: +id,
      };
      await dispatch(adminNotificationsAsyncActions.fetchNotificationsDetail(params));
    }
  }, [id, dispatch, bodyDetail]);

  const handleCancel = useCallback(() => {
    router.push("/customer-service/notifications");
    dispatch(adminNotificationsActions.resetBodyDetail());
  }, [router, dispatch]);

  useEffect(() => {
    handleGetData();
  }, [id]);

  useEffect(() => {
    if (bodyDetail.id !== -1) {
      setFormValues();
    } else {
      setValue("name", user.username || "");
    }
  }, [bodyDetail, setFormValues, user.username, setValue]);

  useEffect(() => {
    const message = bUpdating ? "Edit" : "Add";
    if (bUpdating === "fulfilled" || bAdding === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: `${message} successfully`,
          type: "success",
        }),
      );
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
      <div className="h-full pb-7 px-9 mt-3">
        <div className="flex flex-row items-center justify-between mb-4">
          <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center border-b pb-3 w-full">
            Admin {">"} Customer Service {">"} Notifications {">"} Registration
          </div>
        </div>
        <div className="flex flex-row items-center justify-between mb-4">
          <h3 className="font-bold text-[#171717]/90 w-full text-[18px] underline">Announcement</h3>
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
    </div>
  );
};

export default NotificationRegistration;
