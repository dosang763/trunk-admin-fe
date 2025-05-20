import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import {
  TTermOfUseRegistrationBody,
  TTermOfUseRegistrationByIdBody,
} from "../features/customerService/termOfUseAPI";
import {
  termOfUseActions,
  termOfUseAsyncActions,
} from "../features/customerService/termOfUseSlice";
import { modalSliceActions } from "../features/modal/modal";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { useProfileUser } from "../hooks/useProfileUser";
import { Input } from "./bases/Input";
import RadioButton from "./bases/RadioButton";
import FormWithEditor from "./commons/FormWithEditor";
import LoadingIcon from "./icons/LoadingIcon";

const TermOfUseRegistrationComponent = () => {
  const router = useRouter();
  const { termId } = router.query;
  const dispatch = useAppDispatch();
  const user = useProfileUser();
  const { registrationData, bAdding, bUpdating } = useAppSelector((state) => state.termOfUse);
  const { control, getValues, setValue, watch } = useForm({
    defaultValues: {
      name: registrationData.name || "",
      title: registrationData.title || "",
      uniqueIdentifierName: registrationData.uniqueIdentifierName || "",
      content: registrationData.content || "",
      status: registrationData.status || "active",
      type: registrationData.type || "term",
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
      title="Unique Identifier Name"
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
        }),
      );
    },
    [dispatch, getValues],
  );

  const onSubmit = useCallback(
    async (dataEditor: string) => {
      const formValues = getValues();
      const { id } = registrationData;
      const body: TTermOfUseRegistrationByIdBody | TTermOfUseRegistrationBody = {
        ...formValues,
        content: dataEditor,
      };
      if (id !== -1) {
        (body as TTermOfUseRegistrationByIdBody).id = id;
      }
      await dispatch(
        registrationData.id === -1
          ? termOfUseAsyncActions.addTermOfUse(body as TTermOfUseRegistrationBody)
          : termOfUseAsyncActions.updateTermOfUse(body as TTermOfUseRegistrationByIdBody),
      );
    },
    [getValues, dispatch, registrationData],
  );

  useEffect(() => {
    (async () => {
      if (termId && termId !== "undefined" && registrationData.id === -1) {
        const params = { id: +termId };
        await dispatch(termOfUseAsyncActions.fetchTermOfUseById(params));
      }
    })();
  }, [termId, registrationData, dispatch]);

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
    const message = bUpdating ? "Edit" : "Add";
    if (bUpdating === "fulfilled" || bAdding === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: `${message} successfully`,
          type: "success",
        }),
      );
      router.push("/customer-service/term-of-use");
    } else if (bUpdating === "rejected" || bAdding === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: `${message} unsuccessfully`,
          description: "Invalid config",
          type: "danger",
        }),
      );
      dispatch(termOfUseActions.resetMessageState());
    }
  }, [bUpdating, bAdding, dispatch]);

  return (
    <>
      {termId && termId !== "undefined" && !registrationData.title ? (
        <div className="absolute top-0 left-0 bottom-0 right-0 flex items-center justify-center">
          <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
        </div>
      ) : (
        <div className="grid grid-cols-none grid-rows-[80px_100px_1fr] h-full pb-7 px-9 mt-3">
          <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
            Admin {">"} Custemer Service {">"} Term of Use {">"} Registration
          </div>
          <div className="relative flex flex-col border-t gap-5 pl-6 pt-3">
            <p className="font-bold text-[#171717]/90 w-full text-[18px] underline">Term of Use</p>
            <div className="relative gap-6 flex flex-row pl-6">
              <div className="active-route" />
              <p className="font-medium text-[#171717]/90 w-full text-[14px]">
                {termId && termId !== "undefined" ? "Edit Post" : "Create New Post"}
              </p>
            </div>
          </div>
          <div className="col-span-1 border-t">
            <FormWithEditor
              dataDescription={registrationData.content || ""}
              onCancel={() => router.push("/customer-service/term-of-use")}
              columns={cols}
              onPreview={handlePreview}
              onSubmit={onSubmit}
              isDisabledSubmitBtn={watch("title").trim().length <= 0}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default TermOfUseRegistrationComponent;
