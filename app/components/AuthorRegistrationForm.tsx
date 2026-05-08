import cn from "classnames";
import React, { useCallback, useEffect } from "react";
import FormGrid from "./commons/FormGrid";
import { Controller, useForm } from "react-hook-form";
import { Input } from "./bases/Input";
import { Button } from "./bases/Button";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { useRouter } from "next/router";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { AuthorInfo } from "../features/content/author/authorType";
import { authorAsyncActions } from "../features/content/author/authorSlice";
import authorApi from "../features/content/author/authorApi";

export interface RegistrationForm {
  name: string;
  bankNumber: string;
  memo: string;
  email: string;
}

interface Props {
  onSubmit: (data: RegistrationForm) => Promise<void>;
  author?: AuthorInfo | null;
}

const AuthorRegistrationForm: React.FC<Props> = ({ onSubmit, author }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { authors } = useAppSelector((state) => state.author);
  const defaultValues: RegistrationForm = {
    name: "",
    bankNumber: "",
    memo: "",
    email: "",
  };
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    clearErrors,
    setValue,
    reset,
  } = useForm<RegistrationForm>({
    defaultValues,
  });

  const handleOnSubmit = async (data: RegistrationForm) => {
    data.name = data.name.trim();
    data.bankNumber = data.bankNumber.trim();
    setValue("name", data.name.trim());
    setValue("bankNumber", data.bankNumber.trim());

    if (!data.name) {
      setError("name", {
        message: "The field is required",
      });
      return;
    }
    // if (!handleCheckExistName(data.name)) {
    //   return;
    // }
    await onSubmit(data);
  };

  const rows = [
    <FormGrid.Column
      key="Author"
      title="Author"
      item={
        <Controller
          name="name"
          control={control}
          rules={{ required: "The field is required" }}
          render={({ field }) => (
            <div>
              <div className="flex items-center gap-2 w-1/2">
                <Input
                  {...field}
                  className={cn("input-border input-sm w-full", errors.name && "!border-red-400")}
                />
                <Button
                  type="button"
                  className="btn btn-md btn-primary"
                  onClick={() => handleCheckExistName(field.value)}
                  disabled={!field.value}
                >
                  Check
                </Button>
              </div>
              {errors.name && <p className="text-red-400">{errors.name.message}</p>}
            </div>
          )}
        />
      }
    />,
    <FormGrid.Column
      key="Email"
      title="Email"
      item={
        <Controller
          name="email"
          control={control}
          render={({ field, fieldState: { error } }) => (
            <div className="w-1/2">
              <Input
                {...field}
                className={cn("input-border input-sm w-full", error && "!border-red-400")}
              />
              {error && <p className="text-red-400">{error.message}</p>}
            </div>
          )}
        />
      }
    />,
    <FormGrid.Column
      key="Bank Account Number"
      title="Bank Account Number"
      item={
        <Controller
          name="bankNumber"
          control={control}
          render={({ field }) => (
            <div>
              <Input
                {...field}
                className={cn(
                  "input-border input-sm w-1/2",
                  errors.bankNumber && "!border-red-400"
                )}
              />
              {errors.bankNumber && <p className="text-red-400">{errors.bankNumber.message}</p>}
            </div>
          )}
        />
      }
    />,
    <FormGrid.Column
      key="Memo"
      title="Memo"
      item={
        <Controller
          name="memo"
          control={control}
          render={({ field }) => (
            <textarea {...field} className="input-border w-full h-[175px] p-3 rounded-xl" />
          )}
        />
      }
    />,
  ];

  const handleNavigateToAuthorManagement = useCallback(
    (e: any) => {
      e.preventDefault();
      router.back();
    },
    [router]
  );

  const handleCheckExistName = useCallback(
    async (name: string) => {
      try {
        const res = await authorApi.checkAuthorNameDidExist(name.trim());
        if (res.data.data) {
          setError("name", {
            message: "The name is exist. Please take another name",
          });
        } else {
          clearErrors("name");
          dispatch(
            toastMessageActions.addToastMessage({
              title: "The name is available",
              type: "success",
            })
          );
        }
      } catch (err: any) {
        console.log(err);
        setError("name", {
          message: "Failed to check",
        });
      }
    },
    [authors, dispatch, clearErrors, setError]
  );

  useEffect(() => {
    dispatch(authorAsyncActions.getAllAuthors());
  }, [dispatch]);

  useEffect(() => {
    if (author) {
      reset({
        name: author.name,
        bankNumber: author.bankNumber,
        memo: author.memo,
        email: author.email,
      });
    }
  }, [author]);

  return (
    <form onSubmit={handleSubmit(handleOnSubmit)}>
      <FormGrid rows={rows} />
      <div className="flex justify-center gap-8 mt-10">
        <Button
          type="button"
          className="btn btn-md btn-primary w-[200px]"
          onClick={handleNavigateToAuthorManagement}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          className="btn btn-md btn-green-primary w-[200px]"
          disabled={isSubmitting}
        >
          Confirm
        </Button>
      </div>
    </form>
  );
};

export default AuthorRegistrationForm;
