import { NextPage } from "next";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import QuestionAndAnswerDetail from "@/app/features/customerService/question-answer/components/QuestionAndAnswerDetail";

const QuestionAnswerDetails: NextPage = () => {
  return (
    <DefaultLayout title="Q&A Details" description="Q&A Details">
      <QuestionAndAnswerDetail />
    </DefaultLayout>
  );
};

export default QuestionAnswerDetails;
