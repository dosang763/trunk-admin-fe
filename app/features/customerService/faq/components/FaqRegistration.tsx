import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { useAppDispatch } from "../../../../hooks/common";
import { useProfileUser } from "../../../../hooks/useProfileUser";
import { Input } from "../../../../components/bases/Input";
import FormWithEditor from "../../../../components/commons/FormWithEditor";
import { faqActions } from "../faqSlice";
import { toastMessageActions } from "../../../toastMessage/toastMessageSlice";
import useFAQ from "../useFAQ";
import useCategories from "../../useCategories";
import { STATUS } from "@/app/utils/enum";
import { TFaqOptionDetailParams, TFaqUpdateDetailParams } from "../faqAPI";

const FaqRegistration = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useProfileUser();
  const { categoriesList, fetchCategoriesList } = useCategories();
  const { id } = router.query;

  const {
    bAdding,
    bUpdating,
    faqDetail,
    fetchFaqDetail,
    updateFaqDetail,
    createNewPost,
    resetFaqDetail,
  } = useFAQ();
  const { control, getValues, reset, setValue, watch } = useForm();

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
          render={({ field }) => (
            <Input {...field} required className="input-border input-sm w-full" />
          )}
        />
      }
      key="Title"
    />,
    <FormWithEditor.Column
      title="Category"
      item={
        <div className="flex flex-wrap items-start justify-start gap-x-5 gap-y-1">
          {categoriesList.length > 0 && listFilterActiveStatusCategory.length > 0 ? (
            categoriesList.map((category) => {
              if (category.status === STATUS.ACTIVE) {
                return (
                  <Controller
                    name="categoryId"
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
      key="categoryId"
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
                  checked={field.value === STATUS.ACTIVE}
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
                  checked={field.value === STATUS.INACTIVE}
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
  }, [reset]);

  const onSubmit = useCallback(
    async (dataEditor: string) => {
      const [title] = getValues(["title"]);
      if (title) {
        const formValues = getValues();
        const body: TFaqOptionDetailParams = {
          categoryId: +formValues.categoryId,
          title: formValues.title,
          status: formValues.status,
          name: formValues.name,
          content: dataEditor,
        };
        try {
          if (id && faqDetail) {
            await updateFaqDetail({ id: faqDetail.id, ...body } as TFaqUpdateDetailParams).unwrap();
          } else {
            await createNewPost(body).unwrap();
          }
          handleResetFormData();
        } catch (err) {}
      }
    },
    [getValues, dispatch, handleResetFormData, faqDetail, updateFaqDetail, createNewPost]
  );

  useEffect(() => {
    if (id) fetchFaqDetail({ id: Number(id) });
    fetchCategoriesList();
  }, [id, fetchCategoriesList]);
  useEffect(() => {
    if (id && faqDetail) {
      reset({
        name: faqDetail.admin.username,
        title: faqDetail.title,
        status: faqDetail.status,
        content: faqDetail.content,
        categoryId: faqDetail?.category?.id,
      });
    } else {
      reset({
        name: user.username || "",
        status: STATUS.ACTIVE,
        categoryId: listFilterActiveStatusCategory[0]?.id,
        title: "",
        content: "",
      });
    }
  }, [faqDetail, listFilterActiveStatusCategory, user, id, reset]);
  useEffect(() => {
    if (bAdding === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Add successfully",
          type: "success",
        })
      );
      router.push("/customer-service/faq");
    } else if (bAdding === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Add unsuccessfully",
          description: "Invalid config",
          type: "danger",
        })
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
        })
      );
      router.push("/customer-service/faq");
    } else if (bUpdating === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Update unsuccessfully",
          description: "Invalid config",
          type: "danger",
        })
      );
    }
    dispatch(faqActions.resetUpdating());
  }, [dispatch, bUpdating]);
  useEffect(() => {
    return () => {
      resetFaqDetail();
    };
  }, [resetFaqDetail]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_100px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Customer Service {">"} FAQ {">"} Registration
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
          dataDescription={id ? faqDetail?.content || "" : ""}
          isDisplayPreviewBtn={false}
          onCancel={() => router.push("/customer-service/faq")}
          columns={cols}
          onSubmit={onSubmit}
          // isDisabledSubmitBtn={
          //   watch("title").trim().length <= 0 ||
          //   watch("customerServiceCategoryId") <= 0 ||
          //   listFilterActiveStatusCategory.length <= 0
          // }
        />
      </div>
    </div>
  );
};

export default FaqRegistration;
