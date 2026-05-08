import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import NewCharacterPage from "@/app/components/NewCharacter";

const GenerateNewCharacterId = () => {
  return (
    <DefaultLayout title="Admin List" description="Admin List">
      <NewCharacterPage />
    </DefaultLayout>
  );
};

export default GenerateNewCharacterId;
