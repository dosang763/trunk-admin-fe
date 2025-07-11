import classNames from "classnames";
import Head from "next/head";
import Image from "next/image";
// import Link from "next/link";
import { useRouter } from "next/router";
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import methods from "validator";
import { TObject, TRule } from "../classes/Validator";
import { authActions, authAsyncActions } from "../features/auth/authSlice";
import { useAppDispatch } from "../hooks/common";
import { useValidator } from "../hooks/useValidator";
import { Button } from "./bases/Button";
import { Input } from "./bases/Input";
import CloseEyeIcon from "./icons/CloseEyeIcon";
import ErrorIcon from "./icons/ErrorIcon";
import EyeIcon from "./icons/EyeIcon";
import LoadingIcon from "./icons/LoadingIcon";
import HelperText from "./commons/HelperText";
import { accessTokenStorage } from "../utils/storageManager";
import Link from "next/link";
import useAuth from "../features/auth/hooks/useAuth";
import { AxiosError } from "axios";

const rules: TRule[] = [
  {
    field: "username",
    type: "requireUsername",
    method: methods.isEmpty,
    when: false,
    message: "Username is a required field.",
  },
  {
    field: "password",
    type: "requirePassword",
    method: methods.isEmpty,
    when: false,
    message: "Password is a required field.",
  },
];

const LoginForm = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const rfForm = useRef<HTMLFormElement>(null);
  const validator = useValidator(rules);

  const { token, bLogging, loginError, previousRoute } = useAuth();
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [errors, setErrors] = useState<TObject>({});
  const [showPassword, setShowPassword] = useState(false);
  const [loginErrorMessage, setLoginErrorMessage] = useState<string>("");

  const handleOnLogInBtnClicked = useCallback(async () => {
    validator.validate({
      username: username.trim(),
      password,
    });

    if (!validator.valid) {
      setErrors(validator.errors);
      return;
    }
    await dispatch(
      authAsyncActions.login({
        username: username.trim(),
        password: password,
      })
    )
      .unwrap()
      .catch((err) => {
        const message = (err as AxiosError).message;
        setLoginErrorMessage(message);
      });
  }, [username, password, dispatch, validator]);

  useLayoutEffect(() => {
    const token = accessTokenStorage.get()?.toString();
    (async () => {
      if (token) {
        if (previousRoute) {
          router.push(previousRoute);
        } else {
          router.push("/");
        }
      }
    })();
  }, [dispatch, token, router]);

  // useEffect(() => {
  //   if (bLogging == "rejected" && loginError) {
  //     setErrors({
  //       usernameNotMatch: loginError.username || "",
  //       passwordNotMatch: loginError.password || "",
  //     });
  //   }
  //   return () => {
  //     setErrors({});
  //   };
  // }, [bLogging, loginError]);

  const handleOnUsernameErrorBtnClicked = useCallback(() => {
    const e = { ...errors };
    delete e["requireUsername"];
    delete e["usernameNotMatch"];
    setErrors(e);
    setUsername("");
  }, [errors]);

  const handleOnPasswordErrorBtnClicked = useCallback(() => {
    const e = { ...errors };
    delete e["requirePassword"];
    delete e["passwordNotMatch"];
    setErrors(e);
    setPassword("");
  }, [errors]);

  const handleOnChangeUsername: React.ChangeEventHandler<HTMLInputElement> = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setLoginErrorMessage("");

      handleOnUsernameErrorBtnClicked();
      setUsername(event.target.value);
    },
    [handleOnUsernameErrorBtnClicked]
  );

  const handleOnChangePassword: React.ChangeEventHandler<HTMLInputElement> = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setLoginErrorMessage("");

      handleOnPasswordErrorBtnClicked();
      setPassword(event.target.value);
    },
    [handleOnPasswordErrorBtnClicked]
  );

  const handleOnPasswordTypeBtnClicked = useCallback(() => {
    setShowPassword(!showPassword);
  }, [showPassword]);

  useEffect(() => {
    dispatch(authActions.resetLoginErrors());
  }, [dispatch]);

  const renderUsernameInput = useCallback(() => {
    return (
      <div className="flex flex-col">
        <div>
          <label className="text-[14px] leading-[20px] text-[#171717]/70 font-bold">
            Username{" "}
          </label>
          <span className="text-[#DC413A] mb-5">*</span>
        </div>
        <div className="relative mt-1">
          <Input
            placeholder="Enter username"
            className={classNames(
              "input-md placeholder:text-[#171717]/30 w-full",
              errors.requireUsername || errors.usernameNotMatch
                ? "input-error pr-10"
                : "input-border"
            )}
            value={username}
            maxLength={20}
            onChange={handleOnChangeUsername}
          />
          {errors.usernameNotMatch && (
            <div
              className="absolute top-1/2 right-3 -translate-y-1/2 w-5 h-5"
              onClick={handleOnUsernameErrorBtnClicked}
            >
              <ErrorIcon />
            </div>
          )}
        </div>
        {(errors.requireUsername || errors.usernameNotMatch) && (
          <label className="text-[12px] leading-[18px] text-[#E36761] mt-1 h-[18px]">
            {errors.requireUsername || errors.usernameNotMatch}
          </label>
        )}
      </div>
    );
  }, [
    errors.requireUsername,
    errors.usernameNotMatch,
    handleOnChangeUsername,
    handleOnUsernameErrorBtnClicked,
    username,
  ]);

  const renderPasswordInput = useCallback(() => {
    return (
      <div className="flex flex-col mt-4">
        <div>
          <label className="text-[14px] leading-[20px] text-[#171717]/70 font-bold">
            Password{" "}
          </label>
          <span className="text-[#DC413A] mb-5">*</span>
        </div>
        <div className="relative mt-1">
          <Input
            type={showPassword ? "text" : "password"}
            placeholder="Enter password"
            className={classNames(
              "input-md placeholder:text-[#171717]/30 w-full pr-10",
              errors.requirePassword || errors.passwordNotMatch
                ? "input-error pr-20"
                : "input-border"
            )}
            value={password}
            maxLength={100}
            onChange={handleOnChangePassword}
            onEnter={handleOnLogInBtnClicked}
          />
          {errors.passwordNotMatch && (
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
        {(errors.requirePassword || errors.passwordNotMatch) && (
          <label className="text-[12px] leading-[18px] text-[#E36761] mt-1 h-[18px]">
            {errors.requirePassword || errors.passwordNotMatch}
          </label>
        )}
      </div>
    );
  }, [
    errors.passwordNotMatch,
    errors.requirePassword,
    handleOnChangePassword,
    handleOnLogInBtnClicked,
    handleOnPasswordErrorBtnClicked,
    handleOnPasswordTypeBtnClicked,
    password,
    showPassword,
  ]);

  if (token) return null;

  return (
    <div className="flex flex-col items-center justify-center w-screen h-screen p-5">
      <Head>
        <title>Login</title>
      </Head>
      <div className="max-w-[245px] w-[245px] h-[97px] mb-10 relative">
        <Image src={"/images/TOO3-banner.webp"} layout="fill" alt="logo" />
      </div>
      <form
        ref={rfForm}
        className="flex flex-col w-[550px] max-w-[100%] rounded-[20px] bg-white drop-shadow-[0_4px_40px_rgba(0,0,0,0.1)] py-[50px] px-[60px] mb-[2%]"
      >
        <div className="text-[28px] leading-[40px] font-bold mb-3 text-center">Admin Portal</div>
        <div className="mt-5 mb-8">
          {renderUsernameInput()}
          {renderPasswordInput()}
          {loginErrorMessage && <HelperText className="mt-4">{loginErrorMessage}</HelperText>}
        </div>
        <div>
          <Button
            onClick={handleOnLogInBtnClicked}
            type="button"
            className="btn btn-primary btn-lg w-full font-bold leading-[22px]"
          >
            {bLogging === "pending" && (
              <div className="w-icon-sm h-icon-sm grow-0 shrink-0 mr-4 last:mr-0">
                <LoadingIcon className="fill-icon-dark animate-spin" />
              </div>
            )}
            <span>Log in</span>
          </Button>
        </div>
        <Link href="/forgot-password" passHref>
          <div className="text-right mt-4 text-[16px] leading-[22px] text-[#5796EA] font-bold cursor-pointer">
            Forgot password?
          </div>
        </Link>
      </form>
    </div>
  );
};

export default LoginForm;
