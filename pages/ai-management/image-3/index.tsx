import GenImage3 from "@/app/components/GenImage3";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import Protector from "@/app/components/layouts/Protector";

const GenerateImage3 = () => {
  return (
    <Protector>
      <DefaultLayout title="Admin List" description="Admin List">
        <GenImage3 />
      </DefaultLayout>
    </Protector>
  );
};

export default GenerateImage3;
