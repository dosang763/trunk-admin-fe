import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import Protector from "@/app/components/layouts/Protector";
import { EAiWebtoonCharacterType } from "@/app/API/Testing.type";
import Tested from "@/app/components/Tested";

const TestedPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Tested" description="Tested">
        <Tested type={EAiWebtoonCharacterType.FLUX} />
      </DefaultLayout>
    </Protector>
  );
};

export default TestedPage;
