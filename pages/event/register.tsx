import { NextPage } from "next";
import EventFormComponent from "../../app/components/EventFormComponent";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";

const EventRegister: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Register Event" description="Register Event">
        <EventFormComponent type="register" />
      </DefaultLayout>
    </Protector>
  );
};

export default EventRegister;
