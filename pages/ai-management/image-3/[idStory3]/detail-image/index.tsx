import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import Protector from "@/app/components/layouts/Protector";
import AIImagePage3 from "./[idImage3]";

const ViewImageById3 = () => {
  return (
    <Protector>
      <DefaultLayout title="Admin List" description="Admin List">
        <AIImagePage3 />
      </DefaultLayout>
    </Protector>
  );
};

export default ViewImageById3;
