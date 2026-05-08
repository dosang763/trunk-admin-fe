import React, { useCallback, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { useRouter } from "next/router";
import { useAppDispatch } from "../../../../hooks/common";
import { modalSliceActions } from "../../../../features/modal/modal";
import { toastMessageActions } from "../../../../features/toastMessage/toastMessageSlice";
import {
  TNotificationsBody,
  TNotificationsOptionsDetail,
} from "../../../../features/customerService/notificationsAPI";
import { useProfileUser } from "../../../../hooks/useProfileUser";
import FormWithEditor from "@/app/components/commons/FormWithEditor";
import { Input } from "@/app/components/bases/Input";
import { adminNotificationsActions, adminNotificationsAsyncActions } from "../notificationsSlice";
import useNotifications from "../useNotifications";
import { TYPE_NOTIFICATION } from "@/app/utils/enum";

const NotificationRegistration = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useProfileUser();

  const { id } = router.query;
  const {
    bSystemUpdating,
    bSystemAdding,
    notificationsDetail,
    onAddSystemNotification,
    fetchSystemNotificationsDetail,
    resetNoficationDetail,
  } = useNotifications();
  const isDisabledSubmit = !!(id && notificationsDetail.id === -1);
  const { control, getValues, reset, setValue, watch } = useForm({
    defaultValues: {
      name: notificationsDetail.name || user.username || "",
      title: notificationsDetail.title || "",
      status: notificationsDetail.status || "active",
      notificationType: notificationsDetail.notificationType,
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
              <>
                <div className="flex items-center gap-2">
                  <Input
                    {...field}
                    type="radio"
                    value="active"
                    checked={field.value === "active"}
                    onChange={() => field.onChange("active")}
                  />
                  <label>Active</label>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    {...field}
                    type="radio"
                    value="inactive"
                    checked={field.value === "inactive"}
                    onChange={() => field.onChange("inactive")}
                  />
                  <label>Inactive</label>
                </div>
              </>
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
    dispatch(adminNotificationsActions.resetNotificationsDetail());
  }, [dispatch, reset]);

  const onSubmit = useCallback(
    async (dataEditor: string) => {
      const [title] = getValues(["title"]);
      if (title) {
        const formValues = getValues();
        const { id } = notificationsDetail;
        const body: TNotificationsOptionsDetail | TNotificationsBody = {
          ...formValues,
          content: dataEditor,
          notificationType: TYPE_NOTIFICATION.SYSTEM,
        };
        if (id !== -1) {
          (body as TNotificationsOptionsDetail).id = id;
        }
        if (notificationsDetail.id !== -1) {
          await dispatch(
            adminNotificationsAsyncActions.updateNotificationsDetail(
              body as TNotificationsOptionsDetail
            )
          );
        } else {
          onAddSystemNotification(body as TNotificationsBody);
        }
        handleResetFormData();
        dispatch(adminNotificationsActions.resetNotificationsDetail());
      }
    },
    [getValues, dispatch, notificationsDetail, handleResetFormData]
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
        })
      );
    },
    [dispatch, getValues, notificationsDetail.createdAt]
  );

  const handleCancel = useCallback(() => {
    router.push("/customer-service/notifications");
    dispatch(adminNotificationsActions.resetBodyDetail());
    dispatch(adminNotificationsActions.resetNotificationsDetail());
  }, [router, dispatch]);

  useEffect(() => {
    if (id) {
      fetchSystemNotificationsDetail(+id);
    } else {
      // Reset state when creating new notification (no id)
      resetNoficationDetail();
      dispatch(adminNotificationsActions.resetBodyDetail());
    }
    return () => {
      resetNoficationDetail();
      dispatch(adminNotificationsActions.resetBodyDetail());
    };
  }, [id, fetchSystemNotificationsDetail, resetNoficationDetail, dispatch]);

  useEffect(() => {
    if (id && notificationsDetail) {
      reset({
        name: notificationsDetail.name || "",
        title: notificationsDetail.title || "",
        status: notificationsDetail.status || "active",
        // content: notificationsDetail.content || "",
        notificationType: notificationsDetail.notificationType || TYPE_NOTIFICATION.SYSTEM,
      });
    } else {
      setValue("name", user.username || "");
    }
  }, [notificationsDetail, user.username, setValue]);

  useEffect(() => {
    const message = bSystemUpdating ? "Edit" : "Add";
    if (bSystemUpdating === "fulfilled" || bSystemAdding === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: `${message} successfully`,
          type: "success",
        })
      );
      router.push("/customer-service/notifications");
    } else if (bSystemUpdating === "rejected" || bSystemAdding === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: `${message} unsuccessfully`,
          description: "Invalid config",
          type: "danger",
        })
      );
    }
    dispatch(
      message === "Edit"
        ? adminNotificationsActions.resetUpdating()
        : adminNotificationsActions.resetAdding()
    );
  }, [bSystemUpdating, bSystemAdding, dispatch]);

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
          dataDescription={notificationsDetail.content}
          onCancel={handleCancel}
          columns={cols}
          onPreview={handlePreview}
          onSubmit={onSubmit}
          isDisabledSubmitBtn={isDisabledSubmit || watch("title").trim().length <= 0}
        />
      </div>
    </div>
  );
};

export default NotificationRegistration;
