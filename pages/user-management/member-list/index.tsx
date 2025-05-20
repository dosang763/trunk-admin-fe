import type { NextPage } from "next";
import MemberListComponent from "../../../app/components/MemberListComponent";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import Protector from "../../../app/components/layouts/Protector";
import { useAppDispatch } from "../../../app/hooks/common";
import { useEffect } from "react";
import { userActions } from "../../../app/features/user/userSlice";

const MemberList: NextPage = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(userActions.resetMemberListFilter());
  }, [dispatch]);

  return (
    <Protector>
      <DefaultLayout title="Member List" description="Member List">
        <MemberListComponent />
      </DefaultLayout>
    </Protector>
  );
};

export default MemberList;
