import { NextPage } from "next";
import { useEffect } from "react";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import EventDetailListComponent from "../../app/components/EventDetailListComponent";
import { useAppDispatch } from "../../app/hooks/common";

const EventUserList: NextPage = () => {
  const dispatch = useAppDispatch();

  return (
    <Protector>
      <DefaultLayout title="Event Detail List" description="Event Detail List">
        <EventDetailListComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default EventUserList;
