import React, { useCallback } from "react";
import ConfigurationSection from "./commons/ConfigurationSection";
import ButtonAddNew from "./commons/ButtonAddNew";
import { useAppDispatch } from "../hooks/common";
import { scrollToEndOfElement } from "../utils/utils";
import CategoriesTable from "./CategoriesTable";

const CategoriesComponent = () => {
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
    <div className="grid grid-cols-none grid-rows-[80px_100px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Customer Service {">"} Customer Managing Categories
      </div>
      <div className="relative flex flex-col border-t gap-5 pl-6 pt-3">
        <p className="font-bold text-[#171717]/90 w-full text-[18px] underline">
          Customer Managing Categories
        </p>

        <ConfigurationSection
          expand={true}
          title="Customer Managing Categories"
          isButtonUpdate={false}
          additionalActionNode={
            <React.Fragment>
              <ButtonAddNew onClick={handleOnAddBtnClicked}>Add</ButtonAddNew>
            </React.Fragment>
          }
        >
          <CategoriesTable />
        </ConfigurationSection>
      </div>
    </div>
  );
};

export default CategoriesComponent;
