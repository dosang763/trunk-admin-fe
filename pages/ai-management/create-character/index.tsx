import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import ListPrepareCharacter from "@/app/features/ai-webtoon/create-character/pages/ListPrepareCharacter";

const CreateCharacter = () => {
  return (
    <DefaultLayout title="Create Character" description="Create Character">
      <ListPrepareCharacter />
    </DefaultLayout>
  );
};

export default CreateCharacter;
