import { EAiWebtoonCharacterType } from "@/app/API/Testing.type";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import Protector from "@/app/components/layouts/Protector";
import TestingNew from "@/app/components/TestingNew";

const DetailTestId = () => {
  return (
    <Protector>
      <DefaultLayout title="Testing" description="Testing">
        <TestingNew type={EAiWebtoonCharacterType.SDXL} />
      </DefaultLayout>
    </Protector>
  );
};

export default DetailTestId;
