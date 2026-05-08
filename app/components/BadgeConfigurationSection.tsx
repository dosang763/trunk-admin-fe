import React, { useCallback } from "react";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import BadgeConfigurationTable from "./BadgeConfigurationTable";
import ButtonAddNew from "./commons/ButtonAddNew";
import ConfigurationSection from "./commons/ConfigurationSection";
import {
  badgeConfigurationActions,
  badgeConfigurationAsyncActions,
} from "../features/configuration/badgeConfigurationSlice";
import { scrollToEndOfElement } from "../utils/utils";

function BadgeConfigurationSection() {
  const dispatch = useAppDispatch();
  const { list } = useAppSelector((state) => state.badgeConfiguration);

  const handleOnAddBadgeBtnClicked = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      dispatch(
        badgeConfigurationActions.addNewBadge({
          id: Math.random() * 100000 + "fakeID",
          name: "",
          imageUrl: "",
          thumbnailUrl: "",
          requirementAmount: "" as unknown as number,
          requirementType: "",
          benefitAmount: "" as unknown as number,
          benefitType: "",
          claimCost: "" as unknown as number,
          costToken: "",
        }),
      );
      setTimeout(() => {
        scrollToEndOfElement("badge-table");
      }, 0);
    },
    [dispatch],
  );

  const onUpdateBtnClickedHandler = useCallback(async () => {
    dispatch(badgeConfigurationAsyncActions.updateBadgeList(list));
  }, [dispatch, list]);

  return (
    <ConfigurationSection
      onUpdateBtnClickedHandler={onUpdateBtnClickedHandler}
      title="Badge List"
      additionalActionNode={
        <React.Fragment>
          <ButtonAddNew onClick={handleOnAddBadgeBtnClicked}>Add new badge</ButtonAddNew>
        </React.Fragment>
      }
      isButtonUpdate={true}
    >
      <BadgeConfigurationTable />
    </ConfigurationSection>
  );
}

export default BadgeConfigurationSection;
