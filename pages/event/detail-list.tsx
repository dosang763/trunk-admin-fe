import { NextPage } from "next";
import EventDetailListComponent from "../../app/components/EventDetailListComponent";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";

const EventUserList: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Event Detail List" description="Event Detail List">
        <EventDetailListComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default EventUserList;
