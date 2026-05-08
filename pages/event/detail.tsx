import { NextPage } from "next";
import EventDetailComponent from "../../app/components/EventDetailComponent";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";

const EventDetail: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Event Detail" description="Event Detail">
        <EventDetailComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default EventDetail;
