import { EAiWebtoonCharacterType } from "@/app/API/Testing.type";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import TestingNew from "@/app/components/TestingNew";

const DetailTestId = () => {
  return (
    <DefaultLayout title="Testing" description="Testing">
      <TestingNew type={EAiWebtoonCharacterType.FLUX} />
    </DefaultLayout>
  );
};

export default DetailTestId;
