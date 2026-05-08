import { useCallback, useEffect } from "react";
import { LEVEL_NAME, RARITY, RARITY_NAME } from "../classes/Character";
import {
  registrationRewardActions,
  registrationRewardAsyncActions,
} from "../features/configuration/registrationRewardSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import SelectBox from "./bases/SelectBox";

const RegistrationReward = () => {
  const dispatch = useAppDispatch();

  const { rarity, level } = useAppSelector((state) => state.registrationReward);

  const rarityOption = [
    {
      label: RARITY_NAME.COMMON,
      value: RARITY.COMMON,
    },
    {
      label: RARITY_NAME.RARE,
      value: RARITY.RARE,
    },
    {
      label: RARITY_NAME.UNIQUE,
      value: RARITY.UNIQUE,
    },
    {
      label: RARITY_NAME.HEROIC,
      value: RARITY.HEROIC,
    },
    {
      label: RARITY_NAME.LEGENDARY,
      value: RARITY.LEGENDARY,
    },
  ];

  const levelOption = [
    {
      label: LEVEL_NAME.LEVEL_1,
      value: 1,
    },
    {
      label: LEVEL_NAME.LEVEL_2,
      value: 2,
    },
    {
      label: LEVEL_NAME.LEVEL_3,
      value: 3,
    },
    {
      label: LEVEL_NAME.LEVEL_4,
      value: 4,
    },
    {
      label: LEVEL_NAME.LEVEL_5,
      value: 5,
    },
  ];

  const handleChangeSelect = useCallback(
    (value: string | number, isLevel = false) => {
      if (!isLevel) {
        dispatch(registrationRewardActions.setRarity(value.toString()));
        return;
      }
      dispatch(registrationRewardActions.setLevel(+value));
    },
    [dispatch],
  );

  useEffect(() => {
    dispatch(registrationRewardAsyncActions.fetchRegistrationReward());
  }, [dispatch]);

  return (
    <div className="flex gap-6 items-center">
      <div className="text-[#171717]">Character</div>
      <SelectBox
        customClassName="!w-fit"
        options={rarityOption}
        defaultValue={rarity.toString()}
        onChange={(value) => handleChangeSelect(value)}
      />
      <SelectBox
        customClassName="!w-fit"
        options={levelOption}
        onChange={(value) => handleChangeSelect(value, true)}
        defaultValue={+level}
      />
    </div>
  );
};

export default RegistrationReward;
