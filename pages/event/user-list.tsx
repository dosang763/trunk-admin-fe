import { NextPage } from "next";
import EventUserListComponent from "../../app/components/EventUserListComponent";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";

const EventUserList: NextPage = () => {
  return (
    <Protector>
      <DefaultLayout title="Event User List" description="Event User List">
        <EventUserListComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default EventUserList;
