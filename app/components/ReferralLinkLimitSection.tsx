import { useCallback, useEffect, useState } from "react";
import ConfigurationSection from "./commons/ConfigurationSection";
import { Input } from "./bases/Input";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { referalManagingActions } from "../features/configuration/referralManagingSlice";
import { otherStatAsyncActions } from "../features/configuration/otherStatSlice";

const ReferralLinkLimit = () => {
  const dispatch = useAppDispatch();
  const { refLinkLimit, originRefLinkLimit } = useAppSelector((state) => state.referralManaging);
  const [updating, setUpdating] = useState<boolean>(false);

  const handleOnUpdateBtnClicked = useCallback(async () => {
    setUpdating(true);
    dispatch(
      otherStatAsyncActions.updateOtherStat({
        referralLinkLimit: Number(refLinkLimit),
      }),
    );
    setUpdating(false);
  }, [dispatch, refLinkLimit]);

  const handlBlurRefLinkLimitState = useCallback(
    (value: number | string) => {
      dispatch(referalManagingActions.setRefLinkLimit(value === "" ? originRefLinkLimit : value));
    },
    [dispatch, originRefLinkLimit],
  );

  useEffect(() => {
    dispatch(otherStatAsyncActions.fetchOtherStat());
  }, [dispatch]);

  return (
    <ConfigurationSection
      title="Referral Link Limit"
      onUpdateBtnClickedHandler={handleOnUpdateBtnClicked}
      isButtonUpdate={true}
      isUpdating={updating}
    >
      <div className="w-full flex items-center justify-start gap-6">
        Count
        <Input
          className="input-border input-sm w-24 text-center"
          value={refLinkLimit}
          onChange={(e) => dispatch(referalManagingActions.setRefLinkLimit(e.target.value))}
          onBlur={(e) => handlBlurRefLinkLimitState(e.target.value)}
          onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
        />
      </div>
    </ConfigurationSection>
  );
};

export default ReferralLinkLimit;
