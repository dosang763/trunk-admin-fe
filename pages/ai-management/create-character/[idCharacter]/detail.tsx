import DetailCharacterPage from "@/app/components/DetailCharacterPage";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
// import Protector from "@/app/components/layouts/Protector";

const DetailPage = () => {
  return (
    // <Protector>
    <DefaultLayout title="Detail" description="Detail">
      <DetailCharacterPage />
    </DefaultLayout>
    // </Protector>
  );
};

export default DetailPage;
