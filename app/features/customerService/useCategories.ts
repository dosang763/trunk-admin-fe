import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { categoriesAsyncActions } from "./categoriesSlice";
import { useCallback } from "react";

const useCategories = () => {
  const dispatch = useAppDispatch();
  const categoriesState = useAppSelector((state) => state.categories);
  //  const { listFaq, bDeleting, loading, filters } = categoriesState;

  const fetchCategoriesList = useCallback(async () => {
    dispatch(categoriesAsyncActions.fetchCategoriesList());
  }, [dispatch]);
  return { ...categoriesState, fetchCategoriesList };
};

export default useCategories;
