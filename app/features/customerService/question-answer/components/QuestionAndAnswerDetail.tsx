import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import { toastMessageActions } from "../../../toastMessage/toastMessageSlice";
import { useAppDispatch } from "../../../../hooks/common";
import {
  adminQuestionAndAnswerActions,
  adminQuestionAndAnswerAsyncActions,
} from "../questionAndAnswerSlice";
import InquiryDescription from "./InquiryDescription";
import useQuestionAndAnswer from "../useQuestionAndAnswer";
import ResponseDescription from "./ResponseDescription";

export type TFilePitch = {
  file: File;
  url: string;
};

const QuestionAndAnswerDetail = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { id } = router.query;
  const { bUpdating } = useQuestionAndAnswer();

  const handleGetData = useCallback(() => {
    if (id) {
      const params = {
        id: +id,
      };
      dispatch(adminQuestionAndAnswerAsyncActions.fetchQuestionAndAnswerDetail(params));
    }
  }, [id, dispatch]);

  useEffect(() => {
    handleGetData();
  }, [id]);

  useEffect(() => {
    if (bUpdating === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Reply successfully",
          type: "success",
        })
      );
      router.push("/customer-service/question-answer");
    } else if (bUpdating === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Reply unsuccessfully",
          description: "Invalid config",
          type: "danger",
        })
      );
    }
    dispatch(adminQuestionAndAnswerActions.resetUpdating());
  }, [bUpdating, dispatch]);

  useEffect(() => {
    return () => {
      dispatch(adminQuestionAndAnswerActions.resetQuestionAnswerDetail());
    };
  }, [dispatch]);

  return (
    <div className="h-full pb-7">
      <div className="h-full pb-7 px-9 mt-3">
        <div className="flex flex-row items-center justify-between mb-4">
          <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center border-b pb-3 w-full">
            Admin {">"} Customer Service {">"} 1:1 Q&A {">"} Detail
          </div>
        </div>
        <InquiryDescription />
        <ResponseDescription />
      </div>
    </div>
  );
};

export default QuestionAndAnswerDetail;
