import Head from "next/head";
import Image from "next/image";
import { useRouter } from "next/router";
import { useEffect } from "react";
import { authActions, authAsyncActions } from "../../app/features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "../../app/hooks/common";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";

const ResendPassword = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { bLoadingForgotPassword, forgotPasswordErrors } = useAppSelector((state) => state.auth);
  const email = router.query.email as string;

  const handleOnRetrievePasswordBtnClicked = () => {
    if (email) {
      dispatch(
        authAsyncActions.forgotPassword({
          email: email,
          callback: () => {
            // Stay on resend-password page, no redirect
          },
        })
      );
    } else {
      router.push("/forgot-password");
    }
  };

  useEffect(() => {
    if (forgotPasswordErrors && forgotPasswordErrors.message) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: forgotPasswordErrors.message,

          type: "danger",
        })
      );
      dispatch(authActions.resetForgotPasswordErrors());
    }
  }, [forgotPasswordErrors, dispatch]);

  useEffect(() => {
    dispatch(authActions.resetForgotPasswordErrors());
  }, [dispatch]);

  return (
    <div className="flex flex-col items-center justify-center w-screen h-screen p-5">
      <Head>
        <title>Forgot password</title>
      </Head>
      <div className="max-w-[245px] w-[245px] h-[97px] mb-10 relative">
        <Image src={"/images/logo-login.svg"} layout="fill" alt="logo" />
      </div>
      <div className="w-[767px] max-w-[100%] rounded-[20px] bg-white drop-shadow-[0_4px_40px_rgba(0,0,0,0.1)] py-[42px] px-[76px] mb-[2%]">
        <p className="text-[28px] leading-10 font-bold text-black text-center">
          We have sent an email to you to reset password.
        </p>
        <p className="text-[28px] leading-10 font-bold text-black text-center">Please check it!</p>
        <p className="text-[16px] leading-[22px] text-[#171717]/70 mt-3 text-center">
          This mail may be classified as spam mail inbox.
        </p>
        <p className="text-[16px] leading-[22px] text-[#171717]/70 text-center">
          Haven&apos;t received the email?{" "}
          <span
            className="text-[#5796EA] underline decoration-[#5796EA] cursor-pointer"
            onClick={handleOnRetrievePasswordBtnClicked}
          >
            Resend link
          </span>
        </p>
      </div>
    </div>
  );
};

export default ResendPassword;
