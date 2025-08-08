import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import { toastMessageActions } from "../../../toastMessage/toastMessageSlice";
import { useAppDispatch } from "../../../../hooks/common";
import useLegal from "../../legal/useLegal";
import { LEGAL_TYPE } from "@/app/utils/enum";
import CookieSettingsForm, { TFormValues } from "./CookieSettingsForm";

const CookieSettingsEditComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { legalDetail, updateLegal, fetchLegalDetailById } = useLegal();
  const { cookieSettingsId } = router.query;

  const onSubmit = useCallback(
    async (data: TFormValues) => {
      try {
        await updateLegal({
          ...data,
          id: Number(cookieSettingsId),
          version: "1.0.0",
          type: LEGAL_TYPE.COOKIE_SETTINGS,
        });
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Update successfully",
            type: "success",
          })
        );
        router.push("/customer-service/cookie-settings");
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
    if (cookieSettingsId) {
      fetchLegalDetailById({ id: Number(cookieSettingsId) });
    }
  }, [cookieSettingsId, fetchLegalDetailById]);
  return <CookieSettingsForm dataForm={legalDetail} onSubmit={onSubmit} />;
};

export default CookieSettingsEditComponent;
