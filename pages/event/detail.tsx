import { NextPage } from "next";
import { useEffect } from "react";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import EventDetailComponent from "../../app/components/EventDetailComponent";
import { useAppDispatch } from "../../app/hooks/common";

const EventDetail: NextPage = () => {
  const dispatch = useAppDispatch();

  return (
    <Protector>
      <DefaultLayout title="Event Detail" description="Event Detail">
        <EventDetailComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default EventDetail;
