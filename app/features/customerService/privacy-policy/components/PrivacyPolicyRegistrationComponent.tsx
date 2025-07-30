import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { modalSliceActions } from "../../../modal/modal";
import { toastMessageActions } from "../../../toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../../../../hooks/common";
import { useProfileUser } from "../../../../hooks/useProfileUser";
import { Input } from "../../../../components/bases/Input";
import FormWithEditor from "../../../../components/commons/FormWithEditor";
import {
  TPrivacyPolicyRegistrationBody,
  TPrivacyPolicyRegistrationByIdBody,
} from "../../privacyPolicyAPI";
import { privacyPolicyActions, privacyPolicyAsyncActions } from "../../privacyPolicySlice";
import LoadingIcon from "../../../../components/icons/LoadingIcon";
import RadioButton from "../../../../components/bases/RadioButton";

const PrivacyPolicyRegistrationComponent = () => {
  const router = useRouter();
  const { privacyPolicyId } = router.query;
  const dispatch = useAppDispatch();
  const user = useProfileUser();
  const { registrationData, bAdding, bUpdating } = useAppSelector((state) => state.privacyPolicy);
  const { control, getValues, setValue, watch } = useForm({
    defaultValues: {
      name: registrationData.name || "",
      title: registrationData.title || "",
      uniqueIdentifierName: registrationData.uniqueIdentifierName || "",
      content: registrationData.content || "",
      status: registrationData.status || "active",
      type: registrationData.type || "privacy",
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
      title="Unique Identifier Number"
      item={
        <Controller
          name="uniqueIdentifierName"
          control={control}
          render={({ field }) => <Input {...field} className="input-border input-sm w-full" />}
        />
      }
      key="uniqueIdentifierName"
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
                <RadioButton
                  {...field}
                  checked={field.value === "active"}
                  data-value="active"
                  onClick={() => setValue("status", "active")}
                >
                  Active
                </RadioButton>
              </div>
            )}
          />
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <div className="flex items-center gap-2">
                <RadioButton
                  {...field}
                  checked={field.value === "inactive"}
                  data-value="inactive"
                  onClick={() => setValue("status", "inactive")}
                >
                  Inactive
                </RadioButton>
              </div>
            )}
          />
        </div>
      }
      key="Status"
    />,
  ];

  const handlePreview = useCallback(
    (dataEditor: string) => {
      const [title] = getValues(["title"]);
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/preview-notification-modal",
          propsState: {
            description: dataEditor,
            title,
          },
        })
      );
    },
    [dispatch, getValues]
  );

  const onSubmit = useCallback(
    async (dataEditor: string) => {
      const formValues = getValues();
      const { id } = registrationData;
      const body: TPrivacyPolicyRegistrationByIdBody | TPrivacyPolicyRegistrationBody = {
        ...formValues,
        content: dataEditor,
      };
      if (id !== -1) {
        (body as TPrivacyPolicyRegistrationByIdBody).id = id;
      }
      await dispatch(
        registrationData.id === -1
          ? privacyPolicyAsyncActions.addPrivacyPolicy(body as TPrivacyPolicyRegistrationBody)
          : privacyPolicyAsyncActions.updatePrivacyPolicy(
              body as TPrivacyPolicyRegistrationByIdBody
            )
      );
    },
    [getValues, dispatch, registrationData]
  );

  useEffect(() => {
    (async () => {
      if (privacyPolicyId && privacyPolicyId !== "undefined" && registrationData.id === -1) {
        const params = { id: +privacyPolicyId };
        await dispatch(privacyPolicyAsyncActions.fetchPrivacyPolicyById(params));
      }
    })();
  }, [privacyPolicyId, registrationData, dispatch]);

  useEffect(() => {
    if (registrationData.id !== -1) {
      const { name, title, uniqueIdentifierName, content, status } = registrationData;
      setValue("name", name);
      setValue("title", title);
      setValue("uniqueIdentifierName", uniqueIdentifierName);
      setValue("content", content);
      setValue("status", status);
    } else {
      setValue("name", user.username || "");
    }
  }, [registrationData, setValue, user.username]);

  useEffect(() => {
    const message = bUpdating ? "Update" : "Add";
    if (bUpdating === "fulfilled" || bAdding === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: `${message} successfully`,
          type: "success",
        })
      );
      router.push("/customer-service/privacy-policy");
    } else if (bUpdating === "rejected" || bAdding === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: `${message} unsuccessfully`,
          description: "Invalid config",
          type: "danger",
        })
      );
    }
    if (message === "Add") {
      dispatch(privacyPolicyActions.resetAdding());
    } else if (message === "Update") {
      dispatch(privacyPolicyActions.resetUpdating());
    }
  }, [bUpdating, bAdding, dispatch]);

  return (
    <>
      {privacyPolicyId && privacyPolicyId !== "undefined" && !registrationData.title ? (
        <div className="absolute top-0 left-0 bottom-0 right-0 flex items-center justify-center">
          <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-none grid-rows-[80px_100px_1fr] h-full pb-7 px-9 mt-3">
          <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
            Admin {">"} Custemer Service {">"} Privacy policy {">"} Registration
          </div>
          <div className="relative flex flex-col border-t gap-5 pl-6 pt-3">
            <p className="font-bold text-[#171717]/90 w-full text-[18px] underline">
              Privacy policy
            </p>
            <div className="relative gap-6 flex flex-row pl-6">
              <div className="active-route" />
              <p className="font-medium text-[#171717]/90 w-full text-[14px]">
                {privacyPolicyId && privacyPolicyId !== "undefined"
                  ? "Edit Exist Post"
                  : "Create New Post"}
              </p>
            </div>
          </div>
          <div className="col-span-1 border-t">
            <FormWithEditor
              dataDescription={registrationData.content || ""}
              onCancel={() => router.push("/customer-service/privacy-policy")}
              columns={cols}
              onPreview={handlePreview}
              onSubmit={onSubmit}
              isDisabledSubmitBtn={
                watch("title").trim().length <= 0
                // watch("uniqueIdentifierName").trim().length <= 0
              }
            />
          </div>
        </div>
      )}
    </>
  );
};

export default PrivacyPolicyRegistrationComponent;
