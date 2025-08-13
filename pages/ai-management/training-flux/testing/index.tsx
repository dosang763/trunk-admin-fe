import { EAiWebtoonCharacterType } from "@/app/API/Testing.type";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import Protector from "@/app/components/layouts/Protector";
import TestingNew from "@/app/components/TestingNew";
import { NextPage } from "next/types";

const TestingPage: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Testing" description="Testing">
        <TestingNew type={EAiWebtoonCharacterType.FLUX} />
      </DefaultLayout>
    </Protector>
  );
};

export default TestingPage;
