import { useCallback } from "react";
import { useAppDispatch } from "../hooks/common";
import { scrollToEndOfElement } from "../utils/utils";
import CategoriesTable from "./CategoriesTable";
import ButtonAddNew from "./commons/ButtonAddNew";
import ConfigurationSection from "./commons/ConfigurationSection";

const CustomerManagingCategories = () => {
  const dispatch = useAppDispatch();

  const handleOnAddBtnClicked = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      const id = parseInt((Math.random() * 100000).toString());
      // dispatch(
      //   categoriesActions.addNewCategories({
      //     id: id,
      //     title: "",
      //     createdAt: "",
      //     status: 0,
      //     deletedAt: "",
      //   }),
      // );
      // dispatch(
      //   categoriesActions.newCategories({
      //     id: id,
      //     title: "",
      //     createdAt: "",
      //     status: 0,
      //     deletedAt: "",
      //   }),
      // );
      setTimeout(() => {
        scrollToEndOfElement("categories-table");
      }, 0);
    },
    [dispatch]
  );

  return (
    <ConfigurationSection
      title="Customer Managing Categories"
      isButtonUpdate={false}
      additionalActionNode={
        <>
          <ButtonAddNew onClick={handleOnAddBtnClicked}>Add</ButtonAddNew>
        </>
      }
    >
      <CategoriesTable />
    </ConfigurationSection>
  );
};

export default CustomerManagingCategories;
