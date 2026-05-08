import Head from "next/head";
import { useRouter } from "next/router";
import React, { useCallback, useEffect, useState } from "react";
import methods from "validator";

import classNames from "classnames";
import Image from "next/image";
import Link from "next/link";
import { TObject, TRule } from "../../app/classes/Validator";
import { Button } from "../../app/components/bases/Button";
import { Input } from "../../app/components/bases/Input";
import { authActions, authAsyncActions } from "../../app/features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "../../app/hooks/common";
import { useValidator } from "../../app/hooks/useValidator";
import ErrorIcon from "./icons/ErrorIcon";
import LoadingIcon from "./icons/LoadingIcon";

const validEmail = (value: string) => {
  if (value !== "") return methods.isEmail(value);
  return true;
};

const rules: TRule[] = [
  {
    field: "email",
    type: "requireEmail",
    method: methods.isEmpty,
    when: false,
    message: "Email address is a required field.",
  },
  {
    field: "email",
    type: "validEmail",
    method: validEmail,
    when: true,
    message: "Please enter a valid email address.",
  },
];

const ForgotPassword = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const validator = useValidator(rules);
  const { bLoadingForgotPassword, forgotPasswordErrors } = useAppSelector((state) => state.auth);

  const [email, setEmail] = useState<string>("");
  const [errors, setErrors] = useState<TObject>({});
  const [, setSentRequest] = useState(false);

  const handleOnRetrievePasswordBtnClicked = () => {
    validator.validate({
      email: email.trim(),
    });

    if (!validator.valid) {
      setErrors(validator.errors);
      return;
    }
    dispatch(
      authAsyncActions.forgotPassword({
        email: email.trim(),
        callback: () => router.push(`/resend-password?email=${encodeURIComponent(email.trim())}`),
      })
    );
  };

  const handleOnEmailErrorBtnClicked = useCallback(() => {
    const e = { ...errors };
    delete e["requireEmail"];
    delete e["validEmail"];
    delete e["notRegisteredEmail"];
    setErrors(e);
    setEmail("");
  }, [errors]);

  const handleOnChangeEmail: React.ChangeEventHandler<HTMLInputElement> = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      handleOnEmailErrorBtnClicked();
      setEmail(event.target.value);
    },
    [handleOnEmailErrorBtnClicked]
  );

  useEffect(() => {
    if (forgotPasswordErrors && forgotPasswordErrors.message) {
      if (forgotPasswordErrors.message === "Forgot password token already exists") {
        setErrors({
          notRegisteredEmail: forgotPasswordErrors.message,
        });
      } else if (forgotPasswordErrors.message === "User not found") {
        setErrors({
          notRegisteredEmail: "The email address was not registered.",
        });
      }
    }
    if (
      (forgotPasswordErrors && forgotPasswordErrors.conflict) ||
      bLoadingForgotPassword === "fulfilled"
    ) {
      setSentRequest(true);
    }
    return () => {
      setErrors({});
    };
  }, [forgotPasswordErrors, bLoadingForgotPassword, dispatch]);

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
      <div className="w-[550px] max-w-[100%] h-[480px] rounded-[20px] bg-white drop-shadow-[0_4px_40px_rgba(0,0,0,0.1)] py-[50px] px-[60px] mb-[2%]">
        <div className="text-[28px] leading-[40px] font-bold mb-3 text-center">Password Help</div>
        <div className="text-[16px] leading-[22px] text-[#171717]/70 mt-3 mb-8 text-center">
          Enter your email address. You will receive an email with a link to reset your password.
        </div>
        <div className="mt-5 mb-8">
          <div className="flex flex-col">
            <div>
              <label className="text-[14px] leading-[20px] text-[#171717]/70 font-bold">
                Email address{" "}
              </label>
              <span className="text-[#DC413A] mb-5">*</span>
            </div>
            <div className="relative mt-1">
              <Input
                placeholder="Enter email address"
                className={classNames(
                  "input-md mt-1 placeholder:text-[#171717]/30 w-full",
                  errors.requireEmail || errors.validEmail || errors.notRegisteredEmail
                    ? "input-error pr-10"
                    : "input-border"
                )}
                maxLength={100}
                value={email}
                onChange={handleOnChangeEmail}
                onEnter={handleOnRetrievePasswordBtnClicked}
              />

              {(errors.notRegisteredEmail || errors.validEmail) && (
                <div
                  className="absolute top-1/2 right-3 -translate-y-1/2 w-5 h-5"
                  onClick={handleOnEmailErrorBtnClicked}
                >
                  <ErrorIcon />
                </div>
              )}
            </div>
            {errors.notRegisteredEmail && (
              <label className="text-[12px] leading-[18px] text-[#E36761] pt-1">
                {errors.notRegisteredEmail}
              </label>
            )}
            {errors.requireEmail && (
              <label className="text-[12px] leading-[18px] text-[#E36761] pt-1">
                {errors.requireEmail}
              </label>
            )}
            {errors.validEmail && (
              <label className="text-[12px] leading-[18px] text-[#E36761] pt-1">
                {errors.validEmail}
              </label>
            )}
          </div>
        </div>
        <div>
          <Button
            onClick={handleOnRetrievePasswordBtnClicked}
            className="btn btn-primary btn-lg w-full font-bold leading-[22px] mb-4"
          >
            {bLoadingForgotPassword === "pending" && (
              <div className="w-icon-sm h-icon-sm grow-0 shrink-0 mr-4 last:mr-0">
                <LoadingIcon className="fill-icon-dark animate-spin" />
              </div>
            )}
            Retrieve password
          </Button>
        </div>
        <Link href="/login" passHref>
          <div className="text-[16px] leading-[22px] text-[#5796EA] font-bold cursor-pointer">
            Back to login
          </div>
        </Link>
      </div>
    </div>
  );
};

export default ForgotPassword;
