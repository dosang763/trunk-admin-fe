import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import { toastMessageActions } from "../../../toastMessage/toastMessageSlice";
import { useAppDispatch } from "../../../../hooks/common";
import useLegal from "../../legal/useLegal";
import { LEGAL_TYPE } from "@/app/utils/enum";
import PrivactPolicyForm, { TFormValues } from "./PrivactPolicyForm";
import { AxiosError } from "axios";

const PrivacyPolicyEditComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { legalDetail, updateLegal, fetchLegalDetailById } = useLegal();
  const { privacyPolicyId } = router.query;

  const onSubmit = useCallback(
    async (data: TFormValues) => {
      try {
        await updateLegal({
          ...data,
          id: Number(privacyPolicyId),
          version: "1.0.0",
          type: LEGAL_TYPE.PRIVACY_POLICY,
        });
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Update successfully",
            type: "success",
          })
        );
        router.push("/customer-service/privacy-policy");
      } catch (err) {
        console.log(err);
        if (err instanceof AxiosError) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Add unsuccessfully",
              description: err.response?.data.message,
              type: "danger",
            })
          );
        } else {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Update unsuccessfully",
              description: "Invalid config",
              type: "danger",
            })
          );
        }
      }
    },
    [dispatch]
  );

  useEffect(() => {
    if (privacyPolicyId) {
      fetchLegalDetailById({ id: Number(privacyPolicyId) });
    }
  }, [privacyPolicyId, fetchLegalDetailById]);
  return <PrivactPolicyForm dataForm={legalDetail} onSubmit={onSubmit} />;
};

export default PrivacyPolicyEditComponent;
