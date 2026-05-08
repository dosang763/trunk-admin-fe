import { NextPage } from "next";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import QuestionAndAnswer from "@/app/features/customerService/question-answer/components/QuestionAndAnswer";

const QuestionAnswer: NextPage = () => {
  return (
    <DefaultLayout title="Q&A" description="Q&A">
      <QuestionAndAnswer />
    </DefaultLayout>
  );
};

export default QuestionAnswer;
