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
      <DefaultLayout title="Register Event" description="Register Event">
        <EventFormComponent type="register" />
      </DefaultLayout>
    </Protector>
  );
};

export default EventRegister;
