import moment from "moment";
import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  adminNotificationsActions,
  adminNotificationsAsyncActions,
} from "../features/customerService/notifications/notificationsSlice";
import { TNotificationsOptionsDetail } from "../features/customerService/notificationsAPI";
import { modalSliceActions } from "../features/modal/modal";
import { useAppDispatch } from "../hooks/common";
import { useProfileUser } from "../hooks/useProfileUser";
import { removeEmptyElementFromObj } from "../utils/utils";
import { Input } from "./bases/Input";
import DatePicker from "./commons/DatePicker";
import FormWithEditor from "./commons/FormWithEditor";
import useNotifications from "../features/customerService/notifications/useNotifications";
import { TYPE_NOTIFICATION } from "../utils/enum";

const NotificationIndividualRegistration = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useProfileUser();

  const getUsedIdsDetail = useCallback((recipients: any[]): number[] => {
    if (!recipients || !Array.isArray(recipients)) {
      return [];
    }
    return recipients.map((recipient: any) => recipient.userId);
  }, []);

  const { id } = router.query;
  const {
    bodyDetail,
    notificationsDetail,
    userListId,
    listUserIdRegistrationIndividual,
    bUserAdding,
    bUserUpdating,
    updateFilters,
  } = useNotifications();

  const { control, getValues, reset, setValue, watch } = useForm<{
    name: string;
    userNumber: number;
    title: string;
    date: string;
    status: string;
    notificationType: string;
  }>({
    defaultValues: {
      name: bodyDetail.name || user.username || "",
      userNumber: userListId.length || 0,
      title: bodyDetail.title || "",
      date: "",
      status: bodyDetail.status || "active",
      notificationType: bodyDetail.notificationType,
    },
  });

  const handleChangeDate = useCallback(
    (value: string, key: string) => {
      dispatch(
        adminNotificationsActions.handleChangeOptionsDetail({
          [key]: value,
        })
      );
    },
    [dispatch]
  );

  const handleShowPopupIndividual = useCallback(
    (id: number | string | undefined) => {
      let recipientsData: any[] = [];
      if (id && notificationsDetail && (notificationsDetail as any).recipients) {
        recipientsData = (notificationsDetail as any).recipients.map((recipient: any) => ({
          id: recipient.userId,
          email: recipient.user?.email || recipient.user?.socialId || `User ${recipient.userId}`,
          social: recipient.user?.social || null,
          userSanctions: recipient.user?.userSanctions || null,
        }));
      }

      const propsState = {
        notificationId: id ? +id : undefined,
        listUserIdData:
          recipientsData.length > 0 ? recipientsData : listUserIdRegistrationIndividual,
      };

      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/user-id-individual",
          propsState,
        })
      );
      return;
    },
    [dispatch, listUserIdRegistrationIndividual, notificationsDetail]
  );

  const cols = [
    <FormWithEditor.Column
      title="User Number"
      item={
        <Controller
          name="userNumber"
          control={control}
          render={({ field }) => (
            <div
              onClick={() => handleShowPopupIndividual(id as string)}
              className="w-full min-h-[24px] text-center cursor-pointer"
            >
              {field.value}
            </div>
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
      title="Date"
      item={
        <Controller
          name="date"
          control={control}
          render={() => (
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
        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <div className="flex justify-center gap-4">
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
            </div>
          )}
        />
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
        const { id: bodyDetailId } = bodyDetail;
        let usedIdsDetail: number[] = [];
        if (notificationsDetail && (notificationsDetail as any).recipients) {
          usedIdsDetail = getUsedIdsDetail((notificationsDetail as any).recipients);
        }
        const body = removeEmptyElementFromObj({
          ...formValues,
          content: dataEditor,
          startTime: bodyDetail.from
            ? moment(bodyDetail.from).unix()
            : moment().startOf("day").unix(),
          endTime: bodyDetail.to ? moment(bodyDetail.to).unix() : moment().endOf("day").unix(),
          userIds: usedIdsDetail,
          name: formValues.name,
          title: formValues.title,
          status: formValues.status,
        });

        if (bodyDetailId !== -1) {
          (body as TNotificationsOptionsDetail).id = bodyDetailId;
        }

        if (id) {
          const updateBody = {
            ...body,
            id: +id,
            notificationType: TYPE_NOTIFICATION.USER,
          };

          await dispatch(adminNotificationsAsyncActions.updateNotificationsDetailUser(updateBody));
        } else {
          await dispatch(
            adminNotificationsAsyncActions.addUserNotifications({
              ...body,
              userIds: userListId,
              notificationType: TYPE_NOTIFICATION.USER,
            })
          );
        }

        handleResetFormData();

        dispatch(adminNotificationsActions.setCurrentType("individual"));
        updateFilters({ page: 1 });
        router.push("/customer-service/notifications");
        dispatch(adminNotificationsActions.resetBodyDetail());
      }
    },
    [
      getValues,
      dispatch,
      bodyDetail,
      handleResetFormData,
      updateFilters,
      userListId,
      router,
      id,
      notificationsDetail,
    ]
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

  const setFormValues = useCallback(() => {
    const { userIds, title, status } = bodyDetail;

    let userNumber = 0;
    if (notificationsDetail && (notificationsDetail as any).recipients) {
      userNumber = (notificationsDetail as any).recipients.length;
    } else {
      userNumber = userIds?.length || 0;
    }

    setValue("userNumber", userNumber);
    const titleToSet = id && notificationsDetail ? notificationsDetail.title : title;
    setValue("title", titleToSet);

    const statusToSet = id && notificationsDetail ? notificationsDetail.status : status;
    setValue("status", statusToSet);
  }, [bodyDetail, setValue, notificationsDetail, id]);

  // Concise: sync date once when server values are present
  useEffect(() => {
    if (!id) return;
    const startUnix = (notificationsDetail as any)?.startTime;
    const endUnix = (notificationsDetail as any)?.endTime;
    if (!startUnix && !endUnix) return;
    dispatch(
      adminNotificationsActions.handleChangeOptionsDetail({
        from: startUnix ? moment.unix(Number(startUnix)).format("YYYY-MM-DD") : undefined,
        to: endUnix ? moment.unix(Number(endUnix)).format("YYYY-MM-DD") : undefined,
      })
    );
  }, [id, (notificationsDetail as any)?.startTime, (notificationsDetail as any)?.endTime, dispatch]);

  const handleGetData = useCallback(async () => {
    const params = JSON.parse(localStorage.getItem("paramsList") || "{}");
    if (id && bodyDetail.id === -1) {
      const params = {
        id: +id,
      };
      await dispatch(adminNotificationsAsyncActions.fetchIndividualNotificationsDetail(params));
    } else if (!userListId.length && bodyDetail.id === -1 && params && !id) {
      await dispatch(adminNotificationsAsyncActions.fetchListUserId(params));
    }
  }, [id, dispatch, bodyDetail, userListId]);

  const handleCancel = useCallback(() => {
    dispatch(adminNotificationsActions.setCurrentType("individual"));
    updateFilters({ page: 1 });
    router.push("/customer-service/notifications");
    dispatch(adminNotificationsActions.resetBodyDetail());
  }, [router, dispatch, updateFilters]);

  useEffect(() => {
    if (id && notificationsDetail && (notificationsDetail as any).recipients) {
      setValue("userNumber", (notificationsDetail as any).recipients.length);
    } else {
      setValue("userNumber", userListId.length);
    }
  }, [userListId, notificationsDetail, setValue, id]);

  useEffect(() => {
    handleGetData();
  }, [id]);

  useEffect(() => {
    if (bodyDetail.id !== -1) {
      setFormValues();
    } else if (!id) {
      setValue("name", user.username || "");
    }
  }, [bodyDetail.id, user.username, setValue, id]);

  useEffect(() => {
    if (id && notificationsDetail && notificationsDetail.id !== -1) {
      setFormValues();
    }
  }, [notificationsDetail, id, setFormValues]);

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
          isDisabledSubmitBtn={watch("title")?.trim().length <= 0}
        />
      </div>
    </div>
  );
};

export default NotificationIndividualRegistration;
