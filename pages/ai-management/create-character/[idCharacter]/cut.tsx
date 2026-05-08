import CutCharacterPage from "@/app/components/CutCharacterPage";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
const CutPage = () => {
  return (
    <DefaultLayout title="Cut" description="Cut">
      <CutCharacterPage />
    </DefaultLayout>
  );
};

export default CutPage;
