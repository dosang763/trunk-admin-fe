import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import { toastMessageActions } from "../../../toastMessage/toastMessageSlice";
import { useAppDispatch } from "../../../../hooks/common";
import TermOfUseForm, { TFormValues } from "./TermOfUseForm";
import useTermOfUse from "../useTermOfUse";

const TermOfUseEditComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { legalDetail, updateTermOfUse, fetchTermOfUseDetailById } = useTermOfUse();
  const { termId } = router.query;

  const onSubmit = useCallback(
    async (data: TFormValues) => {
      try {
        await updateTermOfUse({
          ...data,
          id: Number(termId),
          version: "1.0.0",
        });
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Update successfully",
            type: "success",
          })
        );
        router.push("/customer-service/term-of-use");
      } catch (err) {
        console.log(err);
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Update unsuccessfully",
            description: "Invalid config",
            type: "danger",
          })
        );
      }
    },
    [dispatch]
  );

  useEffect(() => {
    if (termId) {
      fetchTermOfUseDetailById({ id: Number(termId) });
    }
  }, [termId, fetchTermOfUseDetailById]);
  return <TermOfUseForm dataForm={legalDetail} onSubmit={onSubmit} />;
};

export default TermOfUseEditComponent;
