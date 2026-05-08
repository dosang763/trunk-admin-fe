import { useCallback, useState } from "react";
import ConfigurationSection from "./commons/ConfigurationSection";
import RewardPaymentsTable from "./RewardPaymentsTable";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { referralManagingAsyncActions } from "../features/configuration/referralManagingSlice";

const RewardPayments = () => {
  const dispatch = useAppDispatch();
  const { rewardPayments } = useAppSelector((state) => state.referralManaging);
  const [updating, setUpdating] = useState<boolean>(false);

  const handleOnUpdateBtnClicked = useCallback(async () => {
    setUpdating(true);
    await dispatch(referralManagingAsyncActions.updateRewardPaymentsConfig(rewardPayments));
    setUpdating(false);
  }, [dispatch, rewardPayments]);

  return (
    <ConfigurationSection
      title="Reward Payments by Mission"
      onUpdateBtnClickedHandler={handleOnUpdateBtnClicked}
      isButtonUpdate={true}
      isUpdating={updating}
    >
      <RewardPaymentsTable />
    </ConfigurationSection>
  );
};

export default RewardPayments;
