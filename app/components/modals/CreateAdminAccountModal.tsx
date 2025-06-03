import React, { BaseHTMLAttributes, useCallback } from "react";
import Modal from "../bases/Modal";
import { Button } from "../bases/Button";
import { modalSliceActions } from "../../features/modal/modal";
import { useAppDispatch } from "../../hooks/common";
import { Input } from "../bases/Input";
import adminAPI, { REQUEST_STATUS } from "../../features/admin/adminAPI";
import SelectBox from "../bases/SelectBox";
import { useForm } from "react-hook-form";
import { VALIDATOR } from "../../utils/validation";
import HelperText from "../commons/HelperText";
import cn from "classnames";
import { toastMessageActions } from "../../features/toastMessage/toastMessageSlice";
import { AxiosError, AxiosResponse } from "axios";
import classNames from "classnames";
import { IErrorResponse } from "@/app/shared/types/type";
import { ROLE_ADMIN } from "@/app/utils/enum";

export interface ICreateAdminAccountModalProps extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
  title?: string;
  content?: string;
  onConfirmHandler?: () => void;
}

interface ICreateAdminForm {
  username: string;
  email: string;
  password: string;
  role: string;
}

export const rolesOption = [
  {
    label: "Super Admin",
    value: ROLE_ADMIN.SUPPER_ADMIN,
  },
  {
    label: "Admin",
    value: ROLE_ADMIN.ADMIN,
  },
];

export default function CreateAdminAccountModal({
  container,
  onConfirmHandler,
}: ICreateAdminAccountModalProps): React.ReactElement {
  const dispatch = useAppDispatch();
  const {
    handleSubmit,
    formState: { errors },
    register,
    setValue,
    setError,
    getValues,
  } = useForm<ICreateAdminForm>({
    mode: "onSubmit",
    reValidateMode: "onSubmit",
    defaultValues: {
      username: "",
      email: "",
      password: "",
      role: "0",
    },
  });

  const handleOnClickCancelButton = useCallback(() => {
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch]);

  const handleOnClickConfirmButton = useCallback(
    async (data: ICreateAdminForm) => {
      try {
        data = {
          email: data.email.trim(),
          username: data.username.trim(),
          password: data.password.trim(),
          role: data.role,
        };

        const res = await adminAPI.register(data);
        if ((res as AxiosResponse).status === REQUEST_STATUS.CREATE_SUCCESS) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Account created",
              description:
                "Your account has been created successfully. Please check mail to set your password.",
              type: "success",
            })
          );
          onConfirmHandler && onConfirmHandler();
          dispatch(modalSliceActions.shiftFromQueue());
        }
      } catch (error) {
        const errResponse = (error as AxiosError<IErrorResponse>)?.response?.data;
        dispatch(
          toastMessageActions.addToastMessage({
            title: "System error!",
            description: errResponse?.message,
            type: "danger",
          })
        );

        // switch ((errResponse as { type?: string })?.type) {
        //   case MSG_ERROR.EMAIL_EXISTED.type:
        //     setError("email", { message: MSG_ERROR.EMAIL_EXISTED.message });
        //     break;
        //   case MSG_ERROR.USERNAME_EXISTED.type:
        //     setError("username", { message: MSG_ERROR.USERNAME_EXISTED.message });
        //     break;

        //   default:
        //     dispatch(
        //       toastMessageActions.addToastMessage({
        //         title: "System error!",
        //         description: "",
        //         type: "danger",
        //       })
        //     );
        //     break;
        // }
      }
    },
    [dispatch, onConfirmHandler, setError]
  );

  const handleOnChangeRole = useCallback(
    (value: unknown) => {
      setValue("role", value as string);
    },
    [setValue]
  );

  return (
    <Modal container={container}>
      <div className="w-modal text-[28px] leading-[40px] font-bold mb-3">Create Admin Account</div>
      <hr className="border-t-2 border-[#171717]/10"></hr>
      <form onSubmit={handleSubmit(handleOnClickConfirmButton)}>
        <div className="mt-5 mb-8">
          <div className="flex flex-col">
            <div>
              <label className="text-[14px] leading-[20px] text-[#171717]/70 font-bold">
                Email{" "}
              </label>
              <span className="text-[#E36761] mb-5">*</span>
            </div>
            <Input
              placeholder="Enter email address"
              maxLength={100}
              className={cn("input-md input-border mt-1", errors.email?.message && "border-err")}
              {...register("email", {
                ...VALIDATOR.email,
                onChange: (event) => {
                  setError("email", {});
                  setValue("email", event.target.value);
                },
              })}
            />
            <HelperText>{errors.email?.message}</HelperText>
          </div>
          <div className="flex flex-col mt-[10px]">
            <div>
              <label className="text-[14px] leading-[20px] text-[#171717]/70 font-bold">
                Username{" "}
              </label>
              <span className="text-[#E36761] mb-5">*</span>
            </div>
            <Input
              placeholder="Enter username"
              maxLength={20}
              className={cn("input-md input-border mt-1", errors.username?.message && "border-err")}
              {...register("username", {
                ...VALIDATOR.userName,
                onChange: (event) => {
                  setError("username", {});
                  setValue("username", event.target.value);
                },
              })}
            />
            <HelperText>{errors.username?.message}</HelperText>
          </div>
          <div className="flex flex-col mt-[10px]">
            <div>
              <label className="text-[14px] leading-[20px] text-[#171717]/70 font-bold">
                Password{" "}
              </label>
              <span className="text-[#E36761] mb-5">*</span>
            </div>
            <Input
              placeholder="Enter password"
              maxLength={20}
              className={cn("input-md input-border mt-1", errors.password?.message && "border-err")}
              {...register("password", {
                ...VALIDATOR.password,
                onChange: (event) => {
                  setError("password", {});
                  setValue("password", event.target.value);
                },
              })}
            />
            <HelperText>{errors.password?.message}</HelperText>
          </div>
          <div className="flex flex-col mt-[10px]">
            <div>
              <label className="text-[14px] leading-[20px] text-[#171717]/70 font-bold">
                Role{" "}
              </label>
            </div>
            <SelectBox
              options={rolesOption}
              defaultValue={getValues("role")}
              customClassName={classNames("h-[48px] mt-1")}
              // wrapperClass="mt-1 w-full max-w-none h-12"
              onChange={handleOnChangeRole}
            />
            <HelperText>{errors.role?.message}</HelperText>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-5">
          <Button className="btn btn-primary btn-lg" type="submit">
            Create admin
          </Button>
          <Button onClick={handleOnClickCancelButton} type="button" className="btn btn-mono btn-lg">
            Cancel
          </Button>
        </div>
      </form>
    </Modal>
  );
}
