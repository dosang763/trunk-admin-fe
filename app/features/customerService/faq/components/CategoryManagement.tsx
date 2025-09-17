import { modalSliceActions } from "@/app/features/modal/modal";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import cn from "classnames";
import { useCallback, useEffect, useState } from "react";
import { Button } from "../../../../components/bases/Button";
import { Input } from "../../../../components/bases/Input";
import FormGrid from "../../../../components/commons/FormGrid";
import DeleteIcon from "../../../../components/icons/DeleteIcon";
import PlusIcon from "../../../../components/icons/PlusIcon";
import { getCategories } from "../categoryFAQSlice";
import faqAPI from "../faqAPI";
import router from "next/router";

const CategoryManagement = () => {
  const { categories } = useAppSelector((state) => state.categoryFAQ);
  const dispatch = useAppDispatch();
  const [isCreatingNewCategory, setIsCreatingNewCategory] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [categoryError, setCategoryError] = useState("");

  const handleCreateNewCategory = useCallback(() => {
    setIsCreatingNewCategory(true);
  }, []);

  const handleCreateCategory = useCallback(async () => {
    const categoryNewName = categoryName.trim();
    try {
      if (!categoryNewName) {
        setCategoryError("The field is required");
        return;
      }
      const checkName = categories.find(
        (category: any) => category.title.toLowerCase() === categoryNewName.toLowerCase()
      );

      if (checkName) {
        setCategoryError(
          `This genre is the same as the one in line ${categories.indexOf(checkName) + 1}`
        );
        return;
      }
      const res = await faqAPI.createCategory({ title: categoryNewName });
      if (res.status === 201) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Create Category Sucessfully!",
            type: "success",
          })
        );
        setIsCreatingNewCategory(false);
        setCategoryName("");
        dispatch(getCategories());
      }
    } catch {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Something went wrong",
          type: "danger",
        })
      );
    }
  }, [dispatch, categoryName]);

  const handleChangeCategoryName = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setCategoryError("");
    setCategoryName(e.target.value);
  }, []);

  const handleCancelCreateNewCategory = useCallback(() => {
    setIsCreatingNewCategory(false);
    setCategoryName("");
    setCategoryError("");
  }, []);

  const handleDeleteCategory = useCallback(
    async (categoryId: string) => {
      try {
        const res = await faqAPI.deleteCategory(categoryId);
        if (res.status === 200) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Delete Category Sucessfully!",
              type: "success",
            })
          );
          dispatch(getCategories());
        }
      } catch (err: any) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Something went wrong",
            type: "danger",
          })
        );
      }
    },
    [dispatch]
  );

  const handleOpenDeleteCategoryConfirmModal = useCallback(
    (categoryId: string) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Are you sure want to delete this genre?",
          onActionHandler: () => handleDeleteCategory(categoryId),
        })
      );
    },
    [dispatch, handleDeleteCategory]
  );

  const rows = [
    <FormGrid.Column
      key="Category"
      title="Category"
      item={
        <ul className="flex flex-col gap-2">
          <div>
            <div>
              <div
                style={{
                  maxWidth: "50%",
                }}
              >
                {categories.map((item, index) => (
                  <div key={item.id}>
                    <li className="py-1">
                      <div className="flex items-center gap-2">
                        <div>
                          {index + 1}. {item.title}
                        </div>
                        <div className="opacity-30">
                          <div
                            className="w-5 cursor-pointer"
                            onClick={() => handleOpenDeleteCategoryConfirmModal(`${item.id}`)}
                          >
                            <DeleteIcon className="fill-[#171717] !w-auto" />
                          </div>
                        </div>
                      </div>
                    </li>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {isCreatingNewCategory && (
            <li className="flex items-center gap-2">
              <div className="flex-1">
                <Input
                  className={cn(
                    "input-border rounded-xl px-3 w-full",
                    categoryError && "!border-red-400"
                  )}
                  value={categoryName}
                  onChange={handleChangeCategoryName}
                />
              </div>

              <div className="flex gap-2 opacity-30 flex-[2]">
                <div className="w-5 cursor-pointer" onClick={handleCreateCategory}>
                  <PlusIcon className="fill-[#171717] !w-auto" />
                </div>
                <div className="w-5 cursor-pointer" onClick={handleCancelCreateNewCategory}>
                  <DeleteIcon className="fill-[#171717] !w-auto" />
                </div>
              </div>
            </li>
          )}
          <li>
            {isCreatingNewCategory && categoryError && (
              <p className="text-red-500">{categoryError}</p>
            )}
          </li>
        </ul>
      }
    />,
  ];

  const handleUpdateCategories = useCallback(async () => {
    await dispatch(
      toastMessageActions.addToastMessage({
        title: "Update Genres Sucessfully!",
        type: "success",
      })
    );
    router.push("/customer-service/faq");
  }, [dispatch]);

  const handleNavigateToComicManagement = useCallback(() => {
    router.back();
  }, [router]);

  useEffect(() => {
    dispatch(getCategories());
  }, [dispatch]);
  return (
    <div className="grid grid-cols-none grid-rows-[80px_1fr] pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Custemer Service {">"} FAQ {">"} Category Management
      </div>
      <div className="flex justify-end  mb-6">
        <Button className="btn btn-md btn-secondary" onClick={handleCreateNewCategory}>
          + Add new Category
        </Button>
      </div>
      <FormGrid rows={rows} />

      <div className="flex justify-center gap-4 mt-8">
        <Button
          className="btn btn-md btn-primary w-[200px]"
          onClick={handleNavigateToComicManagement}
        >
          Cancel
        </Button>
        <Button className="btn btn-md btn-green-primary w-[200px]" onClick={handleUpdateCategories}>
          Confirm
        </Button>
      </div>
    </div>
  );
};

export default CategoryManagement;
