import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import { toastMessageActions } from "../../../toastMessage/toastMessageSlice";
import { useAppDispatch } from "../../../../hooks/common";
import TermOfUseForm, { TFormValues } from "./TermOfUseForm";
import useLegal from "../../legal/useLegal";
import { LEGAL_TYPE } from "@/app/utils/enum";
import { AxiosError } from "axios";

const TermOfUseEditComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { legalDetail, updateLegal, fetchLegalDetailById } = useLegal();
  const { termId } = router.query;

  const onSubmit = useCallback(
    async (data: TFormValues) => {
      try {
        await updateLegal({
          ...data,
          id: Number(termId),
          version: "1.0.0",
          type: LEGAL_TYPE.TERM_OF_USE,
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
    if (termId) {
      fetchLegalDetailById({ id: Number(termId) });
    }
  }, [termId, fetchLegalDetailById]);
  return <TermOfUseForm dataForm={legalDetail} onSubmit={onSubmit} />;
};

export default TermOfUseEditComponent;
