import { EAiWebtoonCharacterType } from "@/app/API/Testing.type";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import TestingNew from "@/app/components/TestingNew";
import type { NextPage } from "next";

const TestingPage: NextPage = () => {
  return (
    <DefaultLayout title="Testing" description="Testing">
      <TestingNew type={EAiWebtoonCharacterType.SDXL} />
    </DefaultLayout>
  );
};

export default TestingPage;
