import { EAiWebtoonCharacterType } from "@/app/API/Testing.type";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
// import Protector from "@/app/components/layouts/Protector";
import TestingNew from "@/app/components/TestingNew";
import type { NextPage } from "next";

const TestingPage: NextPage = () => {
  return (
    // <Protector>
    <DefaultLayout title="Testing" description="Testing">
      <TestingNew type={EAiWebtoonCharacterType.SDXL} />
    </DefaultLayout>
    // </Protector>
  );
};

export default TestingPage;
