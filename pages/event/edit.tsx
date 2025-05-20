import { NextPage } from "next";
import { useEffect } from "react";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import EventFormComponent from "../../app/components/EventFormComponent";
import { useAppDispatch } from "../../app/hooks/common";

const EventRegister: NextPage = () => {
  const dispatch = useAppDispatch();

  return (
    <Protector>
      <DefaultLayout title="Edit Event" description="Edit Event">
        <EventFormComponent type="edit" />
      </DefaultLayout>
    </Protector>
  );
};

export default EventRegister;
