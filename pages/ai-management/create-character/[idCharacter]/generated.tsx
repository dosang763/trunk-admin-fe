// import Protector from "@/app/components/layouts/Protector";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import GeneratedCharacter from "@/app/components/GenerateId";

const NewPage = () => {
  return (
    // <Protector>
    <DefaultLayout title="Generate New" description="Generate New">
      <GeneratedCharacter />
    </DefaultLayout>
    // </Protector>
  );
};

export default NewPage;
