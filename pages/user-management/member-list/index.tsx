import type { NextPage } from "next";
import MemberListComponent from "../../../app/components/pages/user-management/MemberListComponent";
import DefaultLayout from "../../../app/components/layouts/DefaultLayout";
import { useAppDispatch } from "../../../app/hooks/common";
import { useEffect } from "react";
import { userActions } from "../../../app/features/user/userSlice";

const MemberList: NextPage = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(userActions.resetMemberListFilter());
  }, [dispatch]);

  return (
    <DefaultLayout title="Member List" description="Member List">
      <MemberListComponent />
    </DefaultLayout>
  );
};

export default MemberList;
