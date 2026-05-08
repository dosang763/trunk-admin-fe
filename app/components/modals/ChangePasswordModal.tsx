import classNames from "classnames";
import { useCallback, useState } from "react";
import methods from "validator";
import { TObject, TRule } from "../../classes/Validator";
import { modalSliceActions } from "../../features/modal/modal";
import { useAppDispatch } from "../../hooks/common";
import { useValidator } from "../../hooks/useValidator";
import { Button } from "../bases/Button";
import { Input } from "../bases/Input";
import Modal from "../bases/Modal";
import CloseEyeIcon from "../icons/CloseEyeIcon";
import EyeIcon from "../icons/EyeIcon";

export interface IChangePasswordModalProps {
  container: HTMLElement;
  propsState: {
    id: number;
    email: string;
    password?: string;
  };
}

const PASSWORD_REGEX = /^[a-zA-Z0-9_]{6,20}$/;

const securityPassword = (password: string) => {
  return password.match(PASSWORD_REGEX) === null;
};

const rules: TRule[] = [
  {
    field: "password",
    type: "requirePassword",
    method: methods.isEmpty,
    when: false,
    message: "This field is required",
  },
  {
    field: "password",
    type: "securityPassword",
    method: securityPassword,
    when: false,
    message: "The password does not meet the requirements",
  },
];

const ChangePasswordModal = ({ container, propsState }: IChangePasswordModalProps) => {
  const { id, email, password: newPassword } = propsState;
  const dispatch = useAppDispatch();
  const validator = useValidator(rules);
  const [password, setPassword] = useState<string>(newPassword || "");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errors, setErrors] = useState<TObject>({
    password: "",
  });

  const handleOnPasswordTypeBtnClicked = useCallback(() => {
    setShowPassword(!showPassword);
  }, [showPassword]);

  const handleOnPasswordErrorBtnClicked = useCallback(() => {
    const e = { ...errors };
    delete e["requirePassword"];
    delete e["securityPassword"];
    delete e["confirmPasswordNotMatch"];
    setErrors(e);
    setPassword("");
  }, [errors]);

  const handleChangePassword: React.ChangeEventHandler<HTMLInputElement> = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      handleOnPasswordErrorBtnClicked();
      setPassword(event.target.value);
    },
    [handleOnPasswordErrorBtnClicked],
  );

  const handleCancelChangePassword = useCallback(() => {
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch]);

  const handleConfirmChangePassword = useCallback(async () => {
    validator.validate({
      password,
    });
    if (!validator.valid) {
      setErrors(validator.errors);
      return;
    }
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/confirm-change-user-password",
        propsState: {
          id: String(id),
          email,
          password,
        },
      }),
    );
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch, id, email, password, validator]);

  return (
    <Modal container={container}>
      <div className="flex flex-row items-start w-modal mb-3 text-[28px] text-[#171717] leading-[40px] font-bold">
        Change Password
      </div>
      <div className="relative mt-9 text-base w-full grid grid-cols-[1fr_3fr] grid-rows-[0.5fr_1fr] gap-y-4 overflow-hidden">
        <div className="self-center text-left text-[#171717]/50 font-semibold">Email Address</div>
        <div className="self-center text-left pl-6 text-sky-600 underline">{email}</div>
        <div className="self-center text-left text-[#171717]/50 font-semibold">Change Password</div>
        <div className="relative mt-1 pl-6 w-full flex flex-col">
          <div className="relative">
            <Input
              name="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter password"
              className={classNames(
                "input-md input-border placeholder:text-[#171717]/30 w-full pr-10",
                errors.requirePassword || errors.securityPassword
                  ? "input-error pr-20"
                  : "input-border",
              )}
              value={password}
              maxLength={30}
              onChange={handleChangePassword}
              autoComplete="off"
            />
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
          <div className="flex items-center justify-end">
            {errors.requirePassword && (
              <label className="text-[13px] leading-[18px] text-[#D72E33] h-[18px] mt-1">
                {errors.requirePassword}
              </label>
            )}
            {errors.securityPassword && !errors.requirePassword && (
              <label className="text-[13px] leading-[18px] text-[#D72E33] mb-2 h-[18px] mt-1">
                {errors.securityPassword}
              </label>
            )}
          </div>
        </div>
      </div>
      <div className="w-full flex items-center justify-center gap-3 mt-6">
        <Button className="btn btn-primary btn-md" onClick={handleCancelChangePassword}>
          Cancel
        </Button>
        <Button
          className="btn btn-green-primary btn-md"
          onClick={handleConfirmChangePassword}
          disabled={!password}
        >
          Confirm
        </Button>
      </div>
    </Modal>
  );
};

export default ChangePasswordModal;
