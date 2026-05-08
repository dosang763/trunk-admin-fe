import DetailCharacterPage from "@/app/components/DetailCharacterPage";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";

const DetailPage = () => {
  return (
    <DefaultLayout title="Detail" description="Detail">
      <DetailCharacterPage />
    </DefaultLayout>
  );
};

export default DetailPage;
