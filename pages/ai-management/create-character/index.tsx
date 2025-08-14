import DefaultLayout from "@/app/components/layouts/DefaultLayout";
// import Protector from "@/app/components/layouts/Protector";
import ListPrepareCharacter from "@/app/features/ai-webtoon/create-character/pages/ListPrepareCharacter";

const CreateCharacter = () => {
  return (
    // <Protector>
    <DefaultLayout title="Create Character" description="Create Character">
      <ListPrepareCharacter />
    </DefaultLayout>
    // </Protector>
  );
};

export default CreateCharacter;
