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
import { categoryActions, getCategories } from "../categoryFAQSlice";
import faqAPI from "../faqAPI";
import router from "next/router";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";

// a little function to help us with reordering the result
const reorder = <T,>(list: T[], startIndex: number, endIndex: number) => {
  const result = Array.from(list);
  const [removed] = result.splice(startIndex, 1);
  result.splice(endIndex, 0, removed);

  return result;
};

const CategoryManagement = () => {
  const { categories } = useAppSelector((state) => state.categoryFAQ);
  const dispatch = useAppDispatch();
  const [isCreatingNewCategory, setIsCreatingNewCategory] = useState(false);
  const [categoryName, setCategoryName] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [originalOrder, setOriginalOrder] = useState<number[]>([]);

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
  }, [dispatch, categoryName, categories]);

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
    async (categoryId: number) => {
      try {
        const res = await faqAPI.deleteCategory([Number(categoryId)]);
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
            title: err.response.data.message,
            type: "danger",
          })
        );
      }
    },
    [dispatch]
  );

  const handleOpenDeleteCategoryConfirmModal = useCallback(
    (categoryId: number) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Are you sure want to delete this category?",
          onActionHandler: () => handleDeleteCategory(Number(categoryId)),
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
          <DragDropContext
            onDragEnd={function (result) {
              if (!result.destination) {
                return;
              }

              const newItems = reorder(categories, result.source.index, result.destination.index);

              dispatch(categoryActions.setCategories(newItems));
            }}
          >
            <Droppable droppableId="droppable">
              {(provided) => (
                <div
                  {...provided.droppableProps}
                  ref={provided.innerRef}
                  style={{
                    maxWidth: "50%",
                  }}
                >
                  {categories.map((item, index) => (
                    <Draggable
                      key={item.id}
                      draggableId={String(item.id)}
                      index={index}
                      isDragDisabled={isCreatingNewCategory}
                    >
                      {(provided) => (
                        <li
                          className="py-1"
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          {...provided.dragHandleProps}
                        >
                          <div className="flex items-center gap-2">
                            <div
                              className={cn(
                                isCreatingNewCategory ? "cursor-text" : "cursor-grab",
                                "flex-1"
                              )}
                            >
                              {index + 1}. {item.title}
                            </div>
                            <div className="opacity-30">
                              <div
                                className="w-5 cursor-pointer"
                                onClick={() =>
                                  handleOpenDeleteCategoryConfirmModal(Number(item.id))
                                }
                              >
                                <DeleteIcon className="fill-[#171717] !w-auto" />
                              </div>
                            </div>
                          </div>
                        </li>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>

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
    try {
      const changedCategories = categories.filter((category, index) => {
        const originalIndex = originalOrder.findIndex((id) => id === category.id);
        return originalIndex !== index;
      });

      if (changedCategories.length === 0) {
        router.push("/customer-service/faq");
        return;
      }

      const updatePromises = changedCategories.map(async (category) => {
        const newIndex = categories.findIndex((cat) => cat.id === category.id);
        const updateData = {
          id: Number(category.id),
          title: category.title,
          order: newIndex + 1,
        };

        return faqAPI.updateCategory(updateData);
      });

      const results = await Promise.all(updatePromises);

      const allSuccess = results.every((res) => res.status === 200);

      if (allSuccess) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Update Categories Successfully!",
            type: "success",
          })
        );
        router.push("/customer-service/faq");
      }
    } catch {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Something went wrong",
          type: "danger",
        })
      );
    }
  }, [dispatch, categories, originalOrder]);

  const handleNavigateToComicManagement = useCallback(() => {
    router.back();
  }, [router]);

  useEffect(() => {
    dispatch(getCategories());
  }, [dispatch]);

  useEffect(() => {
    if (categories.length > 0) {
      setOriginalOrder(categories.map((cat) => cat.id));
    }
  }, [categories.length]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_1fr] pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Customer Service {">"} FAQ {">"} Category Manager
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
