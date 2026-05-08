import React, { useCallback, useEffect } from "react";
import {
  registrationRewardActions,
  registrationRewardAsyncActions,
} from "../features/configuration/registrationRewardSlice";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import ConfigurationSection from "./commons/ConfigurationSection";
import RegistrationReward from "./RegistrationReward";

function RegistrationRewardConfiguartionSection() {
  const { rarity, level, bUpdating } = useAppSelector((state) => state.registrationReward);
  const dispatch = useAppDispatch();

  const onButtonUpdateClickedHandler = useCallback(async () => {
    await dispatch(
      registrationRewardAsyncActions.updateRegistrationReward({
        rarity,
        level,
      }),
    );
    dispatch(registrationRewardAsyncActions.fetchRegistrationReward());
  }, [dispatch, rarity, level]);

  useEffect(() => {
    if (bUpdating === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Update successfully",
          description: "Registration reward has been updated.",
          type: "success",
        }),
      );
    } else if (bUpdating === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Update unsuccessfully",
          description: "Invalid config",
          type: "danger",
        }),
      );
    }
    dispatch(registrationRewardActions.resetUpdating());
  }, [bUpdating, dispatch]);
  return (
    <ConfigurationSection
      onUpdateBtnClickedHandler={onButtonUpdateClickedHandler}
      title="Registration Reward"
      isButtonUpdate={true}
    >
      <RegistrationReward />
    </ConfigurationSection>
  );
}

export default RegistrationRewardConfiguartionSection;
