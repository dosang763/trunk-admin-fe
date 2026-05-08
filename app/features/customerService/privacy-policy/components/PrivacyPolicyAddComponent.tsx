import { useRouter } from "next/router";
import { useCallback } from "react";
import { toastMessageActions } from "../../../toastMessage/toastMessageSlice";
import { useAppDispatch } from "../../../../hooks/common";
import useLegal from "../../legal/useLegal";
import { LEGAL_TYPE } from "@/app/utils/enum";
import PrivactPolicyForm, { TFormValues } from "./PrivactPolicyForm";
import { AxiosError } from "axios";

const PrivacyPolicyAddComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { addLegal } = useLegal();

  const onSubmit = useCallback(
    async (data: TFormValues) => {
      try {
        await addLegal({
          ...data,
          version: "1.0.0",
          type: LEGAL_TYPE.PRIVACY_POLICY,
        });
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Add successfully",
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
              title: "Add unsuccessfully",
              description: "Invalid config",
              type: "danger",
            })
          );
        }
      }
    },
    [dispatch]
  );
  return <PrivactPolicyForm onSubmit={onSubmit} />;
};

export default PrivacyPolicyAddComponent;
