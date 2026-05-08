import { NextPage } from "next";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import CategoriesComponent from "../../app/components/CategoriesComponent";
import { useAppDispatch } from "../../app/hooks/common";
import { categoriesActions } from "../../app/features/customerService/categoriesSlice";
import { useEffect } from "react";

const Categories: NextPage = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(categoriesActions.resetState());
  }, [dispatch]);
  return (
    <Protector>
      <DefaultLayout title="Categories" description="Categories">
        <CategoriesComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default Categories;
