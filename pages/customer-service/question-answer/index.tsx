import { NextPage } from "next";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import Protector from "../../../app/components/layouts/Protector";
import QuestionAndAnswer from "../../../app/components/QuestionAndAnswer";

const QuestionAnswer: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Q&A" description="Q&A">
        <QuestionAndAnswer />
      </DefaultLayout>
    </Protector>
  );
};

export default QuestionAnswer;
