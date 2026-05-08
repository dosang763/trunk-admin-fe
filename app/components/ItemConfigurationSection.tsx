import React, { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import ButtonAddNew from "./commons/ButtonAddNew";
import ConfigurationSection from "./commons/ConfigurationSection";

import SelectBox from "./bases/SelectBox";
import ItemConfigurationTable from "./ItemConfigurationTable";
import {
  itemConfigurationActions,
  itemConfigurationAsyncActions,
} from "../features/configuration/itemConfigurationSlice";
import { scrollToEndOfElement } from "../utils/utils";

function ItemConfigurationSection() {
  const dispatch = useAppDispatch();
  const { list, itemType } = useAppSelector((state) => state.itemConfiguration);

  const handleOnAddLevelBtnClicked = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      setTimeout(() => {
        scrollToEndOfElement("items-table");
      }, 0);
      if (list.length === 0) {
        return dispatch(
          itemConfigurationActions.addNewItem({
            id: Math.random() * 100000 + "fakeID",
            minimumBonus: "" as unknown as number,
            maximumBonus: "" as unknown as number,
            upgradeCost: 0,
            itemImageUrls: [],
            costToken: "1",
            itemType,
            level: list.length + 1,
          }),
        );
      }
      dispatch(
        itemConfigurationActions.addNewItem({
          id: Math.random() * 100000 + "fakeID",
          minimumBonus: list[list.length - 1].minimumBonus,
          maximumBonus: list[list.length - 1].maximumBonus,
          upgradeCost: 0,
          itemImageUrls: list[list.length - 1].itemImageUrls,
          costToken: "1",
          itemType,
          level: list.length + 1,
        }),
      );
    },
    [dispatch, itemType, list],
  );

  const onUpdateBtnClickedHandler = useCallback(async () => {
    dispatch(itemConfigurationAsyncActions.updateItemConfiguration({ list, itemType }));
  }, [dispatch, itemType, list]);

  const onSelectedHandler = (value: string) => {
    dispatch(itemConfigurationActions.setItemType(value));
  };

  return (
    <ConfigurationSection
      onUpdateBtnClickedHandler={onUpdateBtnClickedHandler}
      title="Item Configuration"
      additionalActionNode={
        <React.Fragment>
          <ButtonAddNew onClick={handleOnAddLevelBtnClicked}>Add level</ButtonAddNew>
        </React.Fragment>
      }
      additionalActiontTitleNode={
        <SelectBox
          defaultValue={itemType}
          onChange={(value) => {
            onSelectedHandler(value.toString());
          }}
          options={[
            { label: "Hat", value: "0" },
            { label: "Glasses", value: "1" },
            { label: "Medicine", value: "2" },
            { label: "Ring", value: "3" },
          ]}
        />
      }
      isButtonUpdate={true}
    >
      <ItemConfigurationTable />
    </ConfigurationSection>
  );
}

export default ItemConfigurationSection;
