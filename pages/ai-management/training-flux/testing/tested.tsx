import { EAiWebtoonCharacterType } from "@/app/API/Testing.type";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import Tested from "@/app/components/Tested";

const TestedPage = () => {
  return (
    <DefaultLayout title="Tested" description="Tested">
      <Tested type={EAiWebtoonCharacterType.FLUX} />
    </DefaultLayout>
  );
};

export default TestedPage;
