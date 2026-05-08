import { NextPage } from "next";
import EventFormComponent from "../../app/components/EventFormComponent";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";

const EventRegister: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Edit Event" description="Edit Event">
        <EventFormComponent type="edit" />
      </DefaultLayout>
    </Protector>
  );
};

export default EventRegister;
