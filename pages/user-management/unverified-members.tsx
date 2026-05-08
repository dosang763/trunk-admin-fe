import { useEffect } from "react";
import UnverifiedMembersComponent from "../../app/components/UnverifiedMembersComponent";
import DefaultLayout from "../../app/components/layouts/DefaultLayout";
import Protector from "../../app/components/layouts/Protector";
import { useAppDispatch } from "../../app/hooks/common";
import { unverifiedMembersActions } from "../../app/features/unverifiedMembers/unverifiedMembersSlice";

const UnverifiedMembers = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(unverifiedMembersActions.resetFilters());
  }, [dispatch]);

  return (
    <Protector>
      <DefaultLayout title="Unverified Members" description="Unverified Members">
        <UnverifiedMembersComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default UnverifiedMembers;
