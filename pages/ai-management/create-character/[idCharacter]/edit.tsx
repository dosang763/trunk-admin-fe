import EditCharacterPage from "@/app/components/EditCharacterPage";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
const EditPage = () => {
  return (
    <DefaultLayout title="Edit" description="Edit">
      <EditCharacterPage />
    </DefaultLayout>
  );
};

export default EditPage;
