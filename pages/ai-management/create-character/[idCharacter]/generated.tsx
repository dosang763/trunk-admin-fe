import GeneratedCharacter from "@/app/components/GenerateId";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";

const NewPage = () => {
  return (
    <DefaultLayout title="Generate New" description="Generate New">
      <GeneratedCharacter />
    </DefaultLayout>
  );
};

export default NewPage;
