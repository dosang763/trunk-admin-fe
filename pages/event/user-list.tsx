import { NextPage } from "next";
import { useEffect } from "react";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import EventUserListComponent from "../../app/components/EventUserListComponent";
import { useAppDispatch } from "../../app/hooks/common";

const EventUserList: NextPage = () => {
  const dispatch = useAppDispatch();

  return (
    <Protector>
      <DefaultLayout title="Event User List" description="Event User List">
        <EventUserListComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default EventUserList;
