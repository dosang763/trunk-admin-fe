import classNames from "classnames";
import Image from "next/image";
import { useRouter } from "next/router";
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import methods from "validator";
import { TObject, TRule } from "../classes/Validator";
import { authActions, authAsyncActions } from "../features/auth/authSlice";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { useValidator } from "../hooks/useValidator";
import ResetPasswordTokenAnnouncement from "./ResetPasswordTokenAnnouncement";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import Panel from "./bases/Panel";
import CloseEyeIcon from "./icons/CloseEyeIcon";
import ErrorIcon from "./icons/ErrorIcon";
import EyeIcon from "./icons/EyeIcon";
import HalfArrowLeftIcon from "./icons/HalfArrowLeftIcon";
import LoadingIcon from "./icons/LoadingIcon";
import LoadingFullScreen from "./LoadingFullScreen";

const PASSWORD_REGEX = /^(?=.*?[A-Z])(?=.*?[0-9])(?=.*?[#!@$%^&*()]).{8,}$/;

const matchPassword = (value: string, field: string, state: TObject) => state[field] === value;

const securityPassword = (password: string) => {
  return password.match(PASSWORD_REGEX) === null;
};

const rules: TRule[] = [
  {
    field: "newPassword",
    type: "requireNewPassword",
    method: methods.isEmpty,
    when: false,
    message: "New password is a required field.",
  },
  {
    field: "newPassword",
    type: "securityNewPassword",
    method: securityPassword,
    when: false,
    message: "The password does not meet the minimum security requirement.",
  },
  {
    field: "confirmPassword",
    type: "requireConfirmPassword",
    method: methods.isEmpty,
    when: false,
    message: "Confirm password is a required field.",
  },
  {
    field: "confirmPassword",
    type: "confirmPasswordNotMatch",
    method: matchPassword,
    when: true,
    args: ["newPassword"],
    message: "New password and Confirm password must be matched.",
  },
];

type Props = {
  token: string | string[] | undefined;
};

const ResetPassword = (props: Props) => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const rfForm = useRef<HTMLFormElement>(null);
  const validator = useValidator(rules);

  const { bLoadingResetPassword, bResetPasswordTokenExpired } = useAppSelector(
    (state) => state.auth
  );

  const [isLoadingCheckToken, setIsLoadingCheckToken] = useState(true);
  const [newPassword, setNewPassword] = useState<string>("");
  const [confirmPassword, setConfirmPassword] = useState<string>("");
  const [errors, setErrors] = useState<TObject>({});
  const [hidePasswordRule, setHidePasswordRule] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useLayoutEffect(() => {
    if (!props.token) return;
    dispatch(authAsyncActions.checkResetPasswordToken(props.token as string))
      .unwrap()
      .finally(() => {
        setIsLoadingCheckToken(false);
      });
  }, [dispatch, props.token]);

  useEffect(() => {
    if (bLoadingResetPassword === "fulfilled") {
      router.push("/reset-password/success");
    } else if (bLoadingResetPassword === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Password reset failed",
          description: "The password link was invalid.",
          type: "danger",
        })
      );
    }
  }, [bLoadingResetPassword, dispatch, router]);

  const handleOnResetPasswordBtnClicked = useCallback(() => {
    const e = validator.validate({
      newPassword,
      confirmPassword,
    });
    setErrors(e);
    if (!validator.valid) return;

    dispatch(
      authAsyncActions.resetPassword({
        token: props.token as string,
        password: newPassword,
      })
    );
  }, [newPassword, confirmPassword, dispatch, validator, props.token]);
  const handleOnPasswordErrorBtnClicked = useCallback(() => {
    const e = { ...errors };
    delete e["requireNewPassword"];
    delete e["securityNewPassword"];
    setErrors(e);
    setNewPassword("");
  }, [errors]);
  const handleOnConfirmPasswordErrorBtnClicked = useCallback(() => {
    const e = { ...errors };
    delete e["requireConfirmPassword"];
    delete e["confirmPasswordNotMatch"];
    setErrors(e);
    setConfirmPassword("");
  }, [errors]);
  const handleOnChangeNewPassword: React.ChangeEventHandler<HTMLInputElement> = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      handleOnPasswordErrorBtnClicked();
      setNewPassword(event.target.value);
    },
    [handleOnPasswordErrorBtnClicked]
  );
  const handleOnChangeConfirmPassword: React.ChangeEventHandler<HTMLInputElement> = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      handleOnConfirmPasswordErrorBtnClicked();
      setConfirmPassword(event.target.value);
    },
    [handleOnConfirmPasswordErrorBtnClicked]
  );
  const handleTogglePasswordRule = useCallback(() => {
    setHidePasswordRule(!hidePasswordRule);
  }, [hidePasswordRule]);
  const handleOnPasswordTypeBtnClicked = useCallback(() => {
    setShowPassword(!showPassword);
  }, [showPassword]);
  const handleOnConfirmPasswordTypeBtnClicked = useCallback(() => {
    setShowConfirmPassword(!showConfirmPassword);
  }, [showConfirmPassword]);
  const renderNewPasswordInput = useCallback(() => {
    return (
      <div className="flex flex-col">
        <div>
          <label className="text-[14px] leading-[20px] text-[#171717]/70 font-bold">
            New password{" "}
          </label>
          <span className="text-[#DC413A] mb-5">*</span>
        </div>
        <div className="relative mt-1">
          <Input
            type={showPassword ? "text" : "password"}
            placeholder="Enter new password"
            className={classNames(
              "input-md w-full mt-1 placeholder:text-[#171717]/30 pr-10",
              errors.requirePassword || errors.securityNewPassword
                ? "input-error pr-20"
                : "input-border"
            )}
            maxLength={100}
            value={newPassword}
            onChange={handleOnChangeNewPassword}
          />
          {errors.securityNewPassword && !errors.requireNewPassword && (
            <div className="absolute top-1/2 right-11 -translate-y-1/2 w-8 h-5 pr-3 border-r border-[#171717]/20">
              <div onClick={handleOnPasswordErrorBtnClicked}>
                <ErrorIcon />
              </div>
            </div>
          )}
          {!showPassword ? (
            <div
              onClick={handleOnPasswordTypeBtnClicked}
              className="absolute top-1/2 right-3 -translate-y-1/2 w-5 h-5 ml-3 opacity-50"
            >
              <CloseEyeIcon />
            </div>
          ) : (
            <div
              onClick={handleOnPasswordTypeBtnClicked}
              className="absolute top-1/2 right-3 -translate-y-1/2 w-5 h-3 ml-3"
            >
              <EyeIcon />
            </div>
          )}
        </div>
        {errors.requireNewPassword && (
          <label className="text-[12px] leading-[18px] text-[#E36761] mt-1 h-[18px]">
            {errors.requireNewPassword}
          </label>
        )}
        {errors.securityNewPassword && !errors.requireNewPassword && (
          <label className="text-[12px] leading-[18px] text-[#E36761] mt-1 h-[18px]">
            {errors.securityNewPassword}
          </label>
        )}
      </div>
    );
  }, [
    errors.requireNewPassword,
    errors.requirePassword,
    errors.securityNewPassword,
    handleOnChangeNewPassword,
    handleOnPasswordErrorBtnClicked,
    handleOnPasswordTypeBtnClicked,
    newPassword,
    showPassword,
  ]);
  const renderConfirmationPasswordInput = useCallback(() => {
    return (
      <div className="flex flex-col mt-5">
        <div>
          <label className="text-[14px] leading-[20px] text-[#171717]/70 font-bold">
            Confirm password{" "}
          </label>
          <span className="text-[#DC413A] mb-5">*</span>
        </div>
        <div className="relative mt-1">
          <Input
            type={showConfirmPassword ? "text" : "password"}
            placeholder="Re-enter new password"
            className={classNames(
              "input-md w-full mt-1 placeholder:text-[#171717]/30 pr-10",
              errors.requireConfirmPassword || errors.confirmPasswordNotMatch
                ? "input-error pr-20"
                : "input-border"
            )}
            maxLength={100}
            value={confirmPassword}
            onChange={handleOnChangeConfirmPassword}
            onEnter={handleOnResetPasswordBtnClicked}
          />
          {errors.confirmPasswordNotMatch && !errors.requireConfirmPassword && (
            <div className="absolute top-1/2 right-11 -translate-y-1/2 w-8 h-5 pr-3 border-r border-[#171717]/20">
              <div onClick={handleOnConfirmPasswordErrorBtnClicked}>
                <ErrorIcon />
              </div>
            </div>
          )}
          {!showConfirmPassword ? (
            <div
              onClick={handleOnConfirmPasswordTypeBtnClicked}
              className="absolute top-1/2 right-3 -translate-y-1/2 w-5 h-5 ml-3 opacity-50"
            >
              <CloseEyeIcon />
            </div>
          ) : (
            <div
              onClick={handleOnConfirmPasswordTypeBtnClicked}
              className="absolute top-1/2 right-3 -translate-y-1/2 w-5 h-3 ml-3"
            >
              <EyeIcon />
            </div>
          )}
        </div>
        {errors.requireConfirmPassword && (
          <label className="text-[12px] leading-[18px] text-[#E36761] mt-1 h-[18px]">
            {errors.requireConfirmPassword}
          </label>
        )}
        {errors.confirmPasswordNotMatch && !errors.requireConfirmPassword && (
          <label className="text-[12px] leading-[18px] text-[#E36761] mt-1 h-[18px]">
            {errors.confirmPasswordNotMatch}
          </label>
        )}
      </div>
    );
  }, [
    confirmPassword,
    errors.confirmPasswordNotMatch,
    errors.requireConfirmPassword,
    handleOnChangeConfirmPassword,
    handleOnConfirmPasswordErrorBtnClicked,
    handleOnConfirmPasswordTypeBtnClicked,
    handleOnResetPasswordBtnClicked,
    showConfirmPassword,
  ]);
  const renderPasswordRules = useCallback(() => {
    return (
      <div className="flex flex-col mt-5 bg-[#171717]/[0.07] rounded-lg p-4">
        <div
          className={classNames(
            "text-[14px] leading-[22px] font-semibold w-full flex flex-rows items-center justify-between",
            "cursor-pointer"
          )}
          onClick={handleTogglePasswordRule}
        >
          <label className="text-[14px] leading-[20px] text-[#171717]/80">View password rule</label>
          <button type="button" className="w-3">
            <HalfArrowLeftIcon
              className={classNames(
                "transition-all duration-500 w-full",
                hidePasswordRule ? "rotate-180" : "rotate-[270deg]"
              )}
            />
          </button>
        </div>
        <div
          className={classNames(
            "text-[14px] leading-5 text-[#171717]/80 transition-all duration-500 overflow-hidden",
            hidePasswordRule ? "h-0 pt-0" : "h-25 pt-4"
          )}
        >
          <p>
            In order to protect your personal data, your password needs to follow the below rules:
          </p>
          <ul className="ml-5 pl-1">
            <li className="list-disc">8 characters minimum length.</li>
            <li className="list-disc">
              Your password must include at least 1 upper case, 1 number and 1 special character (!,
              @, #, $, %, ^, &, *, (, )).
            </li>
          </ul>
        </div>
      </div>
    );
  }, [handleTogglePasswordRule, hidePasswordRule]);
  const renderSubmitButton = useCallback(() => {
    return (
      <div>
        <Button
          onClick={handleOnResetPasswordBtnClicked}
          type="button"
          className="btn btn-primary btn-lg w-full font-bold leading-[22px]"
        >
          {bLoadingResetPassword === "pending" && (
            <div className="w-icon-sm h-icon-sm grow-0 shrink-0 mr-4 last:mr-0">
              <LoadingIcon className="fill-icon-dark animate-spin" />
            </div>
          )}
          <span>Change password</span>
        </Button>
      </div>
    );
  }, [bLoadingResetPassword, handleOnResetPasswordBtnClicked]);
  const renderInputs = useCallback(() => {
    return (
      <React.Fragment>
        <div className="text-[28px] leading-[40px] font-bold mb-3 text-center">Reset password</div>
        <div className="mt-5 mb-8">
          {renderNewPasswordInput()}
          {renderConfirmationPasswordInput()}
          {renderPasswordRules()}
        </div>
      </React.Fragment>
    );
  }, [renderConfirmationPasswordInput, renderNewPasswordInput, renderPasswordRules]);
  useEffect(() => {
    return () => {
      dispatch(authActions.resetLoadingResetPassword());
      dispatch(authActions.resetLoadingResetPassword());
      dispatch(authActions.resetPasswordTokenExprired());
    };
  }, [dispatch, props.token]);
  const renderMain = useCallback((): React.ReactElement => {
    if (isLoadingCheckToken) return <LoadingFullScreen />;
    if (!isLoadingCheckToken && bResetPasswordTokenExpired)
      return <ResetPasswordTokenAnnouncement />;

    return (
      <React.Fragment>
        <div className="max-w-[240px] w-[225px] h-[62px] mb-10 relative">
          <Image src={"/images/logo-login.svg"} layout="fill" alt="logo" />
        </div>
        <form ref={rfForm} className={classNames("w-[550px] max-w-[100%]")}>
          <Panel>
            {renderInputs()}
            {renderSubmitButton()}
          </Panel>
        </form>
      </React.Fragment>
    );
  }, [bResetPasswordTokenExpired, isLoadingCheckToken, renderInputs, renderSubmitButton]);
  return renderMain();
};

export default ResetPassword;
