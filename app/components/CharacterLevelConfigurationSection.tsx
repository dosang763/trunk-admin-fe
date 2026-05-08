import React, { useCallback } from "react";
import { characterLevelAsyncActions } from "../features/configuration/characterLevelConfigurationSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import CharacterLevelTable from "./CharacterLevelTable";
import ConfigurationSection from "./commons/ConfigurationSection";

function CharacterLevelConfigurationSection() {
  const { list, maxLevel } = useAppSelector((state) => state.characterLevelConfiguration);
  const dispatch = useAppDispatch();

  const onUpdateBtnClickedHandler = useCallback(() => {
    dispatch(characterLevelAsyncActions.updateCharacterAttribute({ maxLevel, data: list }));
  }, [dispatch, list, maxLevel]);

  return (
    <ConfigurationSection
      onUpdateBtnClickedHandler={onUpdateBtnClickedHandler}
      title="Character Level up"
      isButtonUpdate={true}
    >
      <CharacterLevelTable />
    </ConfigurationSection>
  );
}

export default CharacterLevelConfigurationSection;
