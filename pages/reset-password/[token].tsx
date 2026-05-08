import { NextPage } from "next";
import Head from "next/head";
import { useRouter } from "next/router";
import React from "react";
import ResetPasswordComponent from "../../app/components/ResetPassword";

const ResetPassword: NextPage = () => {
  const router = useRouter();
  const { token } = router.query;
  return (
    <div className="flex flex-col items-center justify-center w-screen h-screen p-5">
      <Head>
        <title>Reset password</title>
      </Head>
      <ResetPasswordComponent token={token} />
    </div>
  );
};

export default ResetPassword;
