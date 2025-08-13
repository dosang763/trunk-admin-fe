import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import Protector from "@/app/components/layouts/Protector";
import RefinedCharacter from "@/app/components/ListRefined";

const RefineCharacterId = () => {
  return (
    <Protector>
      <DefaultLayout title="Admin List" description="Admin List">
        <RefinedCharacter />
      </DefaultLayout>
    </Protector>
  );
};

export default RefineCharacterId;
