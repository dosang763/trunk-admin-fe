import { NextPage } from "next";
import Head from "next/head";
import { useRouter } from "next/router";
import React, { useEffect } from "react";
import SetPasswordForm from "../../app/components/SetPasswordForm";
import { authActions } from "../../app/features/auth/authSlice";
import { useAppDispatch } from "../../app/hooks/common";

const SetPassword: NextPage = () => {
  const router = useRouter();
  const { token } = router.query;
  const dispatch = useAppDispatch();

  useEffect(() => {
    return () => {
      dispatch(authActions.logout());
    };
  }, [dispatch]);

  return (
    <div className="flex flex-col items-center justify-center w-screen h-screen p-5">
      <Head>
        <title>Set password</title>
      </Head>
      <SetPasswordForm token={token} />
    </div>
  );
};

export default SetPassword;
