import React, { useCallback } from "react";
import { characterAttributeAsyncActions } from "../features/configuration/characterAttributeConfigurationSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import CharacterAttributeTable from "./CharacterAttributeTable";
import ConfigurationSection from "./commons/ConfigurationSection";

function CharacterAttributeConfigurationSection() {
  const { list } = useAppSelector((state) => state.characterAttributeConfiguration);
  const dispatch = useAppDispatch();

  const onButtonUpdateClickedHandler = useCallback(async () => {
    dispatch(characterAttributeAsyncActions.updateCharacterAttribute(list));
  }, [dispatch, list]);
  return (
    <ConfigurationSection
      onUpdateBtnClickedHandler={onButtonUpdateClickedHandler}
      title="Character's Starting Attribute"
      isButtonUpdate={true}
    >
      <CharacterAttributeTable />
    </ConfigurationSection>
  );
}

export default CharacterAttributeConfigurationSection;
