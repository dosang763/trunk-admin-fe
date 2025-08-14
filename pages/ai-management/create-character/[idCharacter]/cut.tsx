import CutCharacterPage from "@/app/components/CutCharacterPage";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
// import Protector from "@/app/components/layouts/Protector";
const CutPage = () => {
  return (
    // <Protector>
    <DefaultLayout title="Cut" description="Cut">
      <CutCharacterPage />
    </DefaultLayout>
    // </Protector>
  );
};

export default CutPage;
