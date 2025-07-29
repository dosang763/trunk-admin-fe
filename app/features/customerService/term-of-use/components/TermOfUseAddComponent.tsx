import { useRouter } from "next/router";
import { useCallback } from "react";
import { toastMessageActions } from "../../../toastMessage/toastMessageSlice";
import { useAppDispatch } from "../../../../hooks/common";
import TermOfUseForm, { TFormValues } from "./TermOfUseForm";
import useTermOfUse from "../useTermOfUse";

const TermOfUseAddComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { addTermOfUse } = useTermOfUse();

  const onSubmit = useCallback(
    async (data: TFormValues) => {
      try {
        await addTermOfUse({
          ...data,
          version: "1.0.0",
        });
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Add successfully",
            type: "success",
          })
        );
        router.push("/customer-service/term-of-use");
      } catch (err) {
        console.log(err);
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Add unsuccessfully",
            description: "Invalid config",
            type: "danger",
          })
        );
      }
    },
    [dispatch]
  );
  return <TermOfUseForm onSubmit={onSubmit} />;
};

export default TermOfUseAddComponent;
