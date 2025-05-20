import { NextPage } from "next";
import DefaultLayout from "../../../../app/components/layouts/DefaultLayout";
import Protector from "../../../../app/components/layouts/Protector";
import QuestionAndAnswerDetail from "../../../../app/components/QuestionAndAnswerDetail";

const QuestionAnswerDetails: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Q&A Details" description="Q&A Details">
        <QuestionAndAnswerDetail />
      </DefaultLayout>
    </Protector>
  );
};

export default QuestionAnswerDetails;
