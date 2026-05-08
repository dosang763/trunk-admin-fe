import { useRouter } from "next/router";
import React, { useCallback } from "react";
import { Button } from "./bases/Button";
import ExpiredIcon from "./icons/ExpiredIcon";
import Logo from "./icons/Logo";

function ResetPasswordTokenAnnouncement() {
  const router = useRouter();
  const handleOnLogInBtnClicked = useCallback(() => {
    router.push("/login");
  }, [router]);
  return (
    <>
      <div className="mb-10 text-center">
        <Logo />
      </div>
      <div className="px-[64px] w-[744px] max-w-[100%] text-center rounded-[20px] bg-white drop-shadow-[0_4px_40px_rgba(0,0,0,0.1)] pt-9 pb-12 flex flex-col items-center">
        <div className="w-[186px]">
          <ExpiredIcon className="!cursor-default" />
        </div>
        <p className="text-[24px] leading-9 text-[#000] mt-4 font-bold">
          Your request to reset your password has expired or the link has already been used
        </p>
        <Button
          onClick={handleOnLogInBtnClicked}
          className="text-[#0F69E1] text-base font-bold mt-4 underline"
        >
          Go to Log in page
        </Button>
      </div>
    </>
  );
}

export default ResetPasswordTokenAnnouncement;
