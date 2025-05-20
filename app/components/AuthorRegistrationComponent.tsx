import React, { useCallback } from "react";
import AuthorRegistrationForm, { RegistrationForm } from "./AuthorRegistrationForm";
import authorApi from "../features/content/author/authorApi";
import { useAppDispatch } from "../hooks/common";
import { AuthorRegistrationRequest } from "../features/content/author/authorType";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useRouter } from "next/router";
import { removeEmptyElementFromObj } from "../utils/utils";

const AuthorRegistrationComponent = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const onSubmit = useCallback(
    async (data: RegistrationForm) => {
      try {
        const params: AuthorRegistrationRequest = {
          ...data,
          userId: Number(data.userId),
        };
        const transformFilter = removeEmptyElementFromObj(params);
        const res = await authorApi.createAuthor(transformFilter);
        if (res.status === 201) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Create Author Successfully!",
              type: "success",
            }),
          );
          router.back();
        }
      } catch (err: any) {
        dispatch(
          toastMessageActions.addToastMessage({
            title:
              err?.response?.data?.type === "webtoon-author/existed"
                ? "The name is exist. Please take another name"
                : err?.response?.data?.type ===
                    "webtoon-author/user-is-already-registered-with-another-author"
                  ? "User is already registered with another author"
                  : "Create Author Failed",
            type: "danger",
          }),
        );
      }
    },
    [dispatch, router],
  );

  return (
    <div className="grid grid-cols-none grid-rows-[80px_1fr] pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Contents {">"} Genre Managements {">"} Add New Authors
      </div>
      <AuthorRegistrationForm onSubmit={onSubmit} />
    </div>
  );
};

export default AuthorRegistrationComponent;
