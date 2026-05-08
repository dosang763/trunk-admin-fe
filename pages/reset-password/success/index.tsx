import React from "react";
import SuccessIcon from "../../../app/components/icons/SuccessIcon";
import { useRouter } from "next/router";
import { useAppDispatch } from "@/app/hooks/common";
import { authActions } from "@/app/features/auth/authSlice";

function ResetPasswordSuccessAnnouncement() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const handleToLoginPage = () => {
    dispatch(authActions.logout());
    router.replace("/login");
  };
  return (
    <div className="flex flex-col items-center justify-center w-screen h-screen p-5">
      <div className="w-[744px] max-w-[100%] rounded-[20px] bg-white drop-shadow-[0_4px_40px_rgba(0,0,0,0.1)] py-10 px-16 flex flex-col items-center m-4">
        <div className="w-[91px] h-[91px]">
          <SuccessIcon className="w-full h-full" />
        </div>
        <p className="text-[28px] leading-10 text-[#000] mt-9 font-bold">
          Password has been reset.
        </p>
        <p className="text-[16px] leading-[22px] text-[#171717]/70 mt-3">
          Log in with your new password
        </p>
        <div className="w-[280px] btn btn-primary btn-lg mt-8" onClick={handleToLoginPage}>
          Log in
        </div>
      </div>
    </div>
  );
}

export default ResetPasswordSuccessAnnouncement;
