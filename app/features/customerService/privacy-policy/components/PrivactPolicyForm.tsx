import { Input } from "@/app/components/bases/Input";
import RadioButton from "@/app/components/bases/RadioButton";
import FormWithEditor from "@/app/components/commons/FormWithEditor";
import { modalSliceActions } from "@/app/features/modal/modal";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "@/app/hooks/common";
import { useProfileUser } from "@/app/hooks/useProfileUser";
import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { ILegal, TLegalFormBody } from "../../legal/type";
import { legalActions } from "../../legal/legalSlice";
import { STATUS } from "@/app/utils/enum";
import useLegal from "../../legal/useLegal";

export type TFormValues = Omit<TLegalFormBody, "type" | "version">;

interface PrivactPolicyFormProps {
  dataForm?: ILegal;
  onSubmit?: (dataForm: TFormValues) => void;
}
const PrivactPolicyForm = ({ dataForm, onSubmit }: PrivactPolicyFormProps) => {
  const router = useRouter();
  const { privacyPolicyId } = router.query;
  const dispatch = useAppDispatch();
  const user = useProfileUser();
  const { bAdding, bUpdating, resetState } = useLegal();
  const { control, getValues, setValue, reset, watch } = useForm<TFormValues>();
  const cols = [
    <FormWithEditor.Column title="Name" item={<>{user.username}</>} key="Name" />,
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
          name="name"
          control={control}
          render={({ field }) => <Input {...field} className="input-border input-sm w-full" />}
        />
      }
      key="name"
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

  const handleSubmit = useCallback((dataEditor: string) => {
    const formValues = getValues();
    const dataEmit: TFormValues = {
      title: formValues.title,
      name: formValues.name,
      status: formValues.status,
      content: dataEditor,
    };
    onSubmit?.(dataEmit);
  }, []);

  useEffect(() => {
    if (dataForm) {
      reset({
        name: dataForm.name || "",
        title: dataForm.title || "",
        content: dataForm.content || "",
        status: dataForm.status || STATUS.ACTIVE,
      });
    } else {
      reset({
        status: STATUS.ACTIVE,
        title: "",
      });
    }
  }, [dataForm, reset]);

  useEffect(() => {
    const message = bUpdating ? "Edit" : "Add";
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
      dispatch(legalActions.resetMessageState());
    }
  }, [bUpdating, bAdding, dispatch]);
  useEffect(() => {
    return () => {
      resetState();
    };
  }, [resetState]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_100px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Custemer Service {">"} Privacy policy {">"} Registration
      </div>
      <div className="relative flex flex-col border-t gap-5 pl-6 pt-3">
        <p className="font-bold text-[#171717]/90 w-full text-[18px] underline">Privacy policy</p>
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
          dataDescription={dataForm?.content || ""}
          onCancel={() => router.push("/customer-service/privacy-policy")}
          columns={cols}
          onPreview={handlePreview}
          onSubmit={handleSubmit}
          isDisabledSubmitBtn={watch("title")?.trim().length <= 0}
        />
      </div>
    </div>
  );
  // return (
  //   <>
  //     <div className="grid grid-cols-none grid-rows-[80px_100px_1fr] h-full pb-7 px-9 mt-3">
  //       <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
  //         Admin {">"} Custemer Service {">"} Term of Use {">"} Registration
  //       </div>
  //       <div className="relative flex flex-col border-t gap-5 pl-6 pt-3">
  //         <p className="font-bold text-[#171717]/90 w-full text-[18px] underline">Term of Use</p>
  //         <div className="relative gap-6 flex flex-row pl-6">
  //           <div className="active-route" />
  //           <p className="font-medium text-[#171717]/90 w-full text-[14px]">
  //             {termId && termId !== "undefined" ? "Edit Post" : "Create New Post"}
  //           </p>
  //         </div>
  //       </div>
  //       <div className="col-span-1 border-t">
  //         <FormWithEditor
  //           dataDescription={dataForm?.content || ""}
  //           onCancel={() => router.push("/customer-service/term-of-use")}
  //           columns={cols}
  //           onPreview={handlePreview}
  //           onSubmit={handleSubmit}
  //           isDisabledSubmitBtn={watch("title")?.trim().length <= 0}
  //         />
  //       </div>
  //     </div>
  //   </>
  // );
};
export default PrivactPolicyForm;
