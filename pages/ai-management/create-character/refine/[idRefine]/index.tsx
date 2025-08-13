import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import Protector from "@/app/components/layouts/Protector";
import NewRefinePage from "@/app/components/NewRefine";

const RefineCharacterId = () => {
  return (
    <Protector>
      <DefaultLayout title="Admin List" description="Admin List">
        <NewRefinePage />
      </DefaultLayout>
    </Protector>
  );
};

export default RefineCharacterId;
