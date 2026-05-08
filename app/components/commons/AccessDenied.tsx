import { authActions } from "@/app/features/auth/authSlice";
import { Button } from "../bases/Button";
import { useRouter } from "next/router";
import { useAppDispatch } from "@/app/hooks/common";
import React from "react";

interface AccessDeniedProps {
  title?: React.ReactNode;
  description?: string;
}
const AccessDenied = ({ description, title }: AccessDeniedProps) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const handleLogout = () => {
    dispatch(authActions.logout());
    router.push("/login");
  };

  return (
    <div className="container px-5 mx-auto flex flex-col justify-center items-center gap-3 h-screen">
      <div className="text-2xl font-bold text-center">
        {title ?? (
          <>
            You don’t have permission to access this system. <br />
            Please contact your administrator.
          </>
        )}
      </div>
      <div className="text-lg text-[#3c3c43] text-center">
        {description ?? "You currently have no accessible menus in the system."}
      </div>
      <Button className="btn btn-primary py-[10px] px-2.5 rounded-lg" onClick={handleLogout}>
        Go back to login page
      </Button>
    </div>
  );
};

export default AccessDenied;
