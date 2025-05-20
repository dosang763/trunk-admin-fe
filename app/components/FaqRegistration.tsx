import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { useProfileUser } from "../hooks/useProfileUser";
import { Input } from "./bases/Input";
import FormWithEditor from "./commons/FormWithEditor";
import { faqActions, faqAsyncActions } from "../features/customerService/faqSlice";
import { categoriesAsyncActions } from "../features/customerService/categoriesSlice";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { TFaqOptionDetail } from "../features/customerService/faqAPI";

const FaqRegistration = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useProfileUser();
  const { id } = router.query;

  const { bAdding, bUpdating, bodyDetail } = useAppSelector((state) => state.faq);
  const { categoriesList } = useAppSelector((state) => state.categories);
  const { control, getValues, reset, setValue, watch } = useForm({
    defaultValues: {
      id: bodyDetail.id || -1,
      title: bodyDetail.title || "",
      name: bodyDetail.name || user.username || "",
      customerServiceCategoryId: bodyDetail.customerServiceCategoryId || -1,
      status: bodyDetail.status || "active",
      content: bodyDetail.content || "",
      type: bodyDetail.type || "faq",
    },
  });

  const listFilterActiveStatusCategory = useMemo(() => {
    return categoriesList.filter((ele) => ele.status);
  }, [categoriesList]);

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
      title="Category"
      item={
        <div className="flex justify-center gap-4">
          {categoriesList.length > 0 && listFilterActiveStatusCategory.length > 0 ? (
            categoriesList.map((category) => {
              if (category.status === 1) {
                return (
                  <Controller
                    name="customerServiceCategoryId"
                    control={control}
                    key={category.id}
                    render={({ field }) => (
                      <div className="flex items-center gap-2">
                        <Input
                          {...field}
                          type="radio"
                          id={String(category.id)}
                          value={category.id}
                          checked={field.value == category.id}
                        />
                        <label htmlFor={String(category.id)}>{category.title}</label>
                      </div>
                    )}
                  />
                );
              }
            })
          ) : (
            <>Preparing</>
          )}
        </div>
      }
      key="customerServiceCategoryId"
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
                <Input
                  {...field}
                  type="radio"
                  id="active"
                  value="active"
                  checked={field.value === "active"}
                />
                <label htmlFor="active">Active</label>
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
                  id="inactive"
                  value="inactive"
                  checked={field.value === "inactive"}
                />
                <label htmlFor="inactive">Inactive</label>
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
    dispatch(faqActions.resetBodyDetail());
  }, [dispatch, reset]);

  const onSubmit = useCallback(
    async (dataEditor: string) => {
      const [title] = getValues(["title"]);
      if (title) {
        const formValues = getValues();
        const { id } = bodyDetail;
        const body: TFaqOptionDetail = {
          ...formValues,
          content: dataEditor,
        };
        if (id !== -1) {
          (body as TFaqOptionDetail).id = id;
          await dispatch(faqAsyncActions.updateFaqDetail(body as TFaqOptionDetail));
        } else {
          await dispatch(faqAsyncActions.createNewFaq(body));
        }
        handleResetFormData();
      }
    },
    [getValues, dispatch, bodyDetail, handleResetFormData],
  );

  const handleGetData = useCallback(async () => {
    await dispatch(categoriesAsyncActions.fetchCategoriesList());
    if (id && bodyDetail.id === -1) {
      const params = {
        id: +id,
      };
      await dispatch(faqAsyncActions.fetchFaqDetail(params));
    }
  }, [id, dispatch, bodyDetail]);

  useEffect(() => {
    handleGetData();
  }, [id]);

  useEffect(() => {
    if (bodyDetail.id !== -1) {
      const { title, customerServiceCategoryId, status, content } = bodyDetail;
      setValue("name", user.username || "");
      setValue("title", title);
      setValue("customerServiceCategoryId", customerServiceCategoryId);
      setValue("status", status);
      setValue("content", content);
    } else {
      setValue("name", user.username || "");
      setValue("customerServiceCategoryId", listFilterActiveStatusCategory[0]?.id);
    }
  }, [bodyDetail, setValue, user.username, dispatch, listFilterActiveStatusCategory]);

  useEffect(() => {
    if (bAdding === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Add successfully",
          type: "success",
        }),
      );
      router.push("/customer-service/faq");
    } else if (bAdding === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Add unsuccessfully",
          description: "Invalid config",
          type: "danger",
        }),
      );
    }
    dispatch(faqActions.resetAdding());
  }, [dispatch, bAdding]);

  useEffect(() => {
    if (bUpdating === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Update successfully",
          type: "success",
        }),
      );
      router.push("/customer-service/faq");
    } else if (bUpdating === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Update unsuccessfully",
          description: "Invalid config",
          type: "danger",
        }),
      );
    }
    dispatch(faqActions.resetUpdating());
  }, [dispatch, bUpdating]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_100px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Custemer Service {">"} FAQ {">"} Registration
      </div>
      <div className="relative flex flex-col border-t gap-5 pl-6 pt-3">
        <p className="font-bold text-[#171717]/90 w-full text-[18px] underline">FAQ</p>
        <div className="relative gap-6 flex flex-row pl-6">
          <div className="active-route" />
          <p className="font-medium text-[#171717]/90 w-full text-[14px]">Create New Post</p>
        </div>
      </div>
      <div className="col-span-1 border-t">
        <FormWithEditor
          dataDescription={bodyDetail.content || ""}
          isDisplayPreviewBtn={false}
          onCancel={() => router.push("/customer-service/faq")}
          columns={cols}
          onSubmit={onSubmit}
          isDisabledSubmitBtn={
            watch("title").trim().length <= 0 ||
            watch("customerServiceCategoryId") <= 0 ||
            listFilterActiveStatusCategory.length <= 0
          }
        />
      </div>
    </div>
  );
};

export default FaqRegistration;
