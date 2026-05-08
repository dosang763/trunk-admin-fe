import React, { useCallback } from "react";
import { rarityChanceConfigurationAsyncActions } from "../features/configuration/rarityChanceConfigurationSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import ConfigurationSection from "./commons/ConfigurationSection";
import RarityTable from "./RarityTable";

function RarityConfigurationSection() {
  const dispatch = useAppDispatch();
  const { list } = useAppSelector((state) => state.rarityChanceConfiguration);

  const onUpdateBtnClickedHandler = useCallback(async () => {
    await dispatch(rarityChanceConfigurationAsyncActions.updateRarityChance(list));
    dispatch(rarityChanceConfigurationAsyncActions.fetchRarityChance());
  }, [dispatch, list]);

  return (
    <ConfigurationSection
      onUpdateBtnClickedHandler={onUpdateBtnClickedHandler}
      title="Rarity Chance"
      isButtonUpdate={true}
    >
      <RarityTable />
    </ConfigurationSection>
  );
}

export default RarityConfigurationSection;
