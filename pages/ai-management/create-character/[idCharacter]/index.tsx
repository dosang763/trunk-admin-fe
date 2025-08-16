import DefaultLayout from "@/app/components/layouts/DefaultLayout";
// import Protector from "@/app/components/layouts/Protector";
import NewCharacterPage from "@/app/components/NewCharacter";

const GenerateNewCharacterId = () => {
  return (
    // <Protector>
    <DefaultLayout title="Admin List" description="Admin List">
      <NewCharacterPage />
    </DefaultLayout>
    // </Protector>
  );
};

export default GenerateNewCharacterId;
