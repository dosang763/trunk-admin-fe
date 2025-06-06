import cn from "classnames";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import FormGrid from "./commons/FormGrid";
import { Controller, useForm } from "react-hook-form";
import { Input } from "./bases/Input";
import { Button } from "./bases/Button";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { useRouter } from "next/router";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import authorApi from "../features/content/author/authorApi";
import { AuthorInfo } from "../features/content/author/authorType";
import FolderIcon from "./icons/FolderIcon";
import { removeEmptyElementFromObj } from "../utils/utils";
import userAPI, { TUserSortBy } from "../features/user/userAPI";
import { ISocial } from "../features/user/userSlice";
import { listLoginSNS } from "../constants/social";
import Web3 from "web3";

export interface RegistrationForm {
  name: string;
  userId: string;
  address: string;
  memo: string;
  toothreeLinkedId: string;
}

interface Props {
  onSubmit: (data: RegistrationForm) => Promise<void>;
  author?: AuthorInfo;
}

const AuthorRegistrationForm: React.FC<Props> = ({ onSubmit, author }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { memberListFilter } = useAppSelector((state) => state.user);
  const rSearchRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState<boolean>(false);
  const [suggestList, setSuggestList] = useState<Array<{ label: string | null; value: string }>>(
    []
  );
  const [socialList, setSocialList] = useState<Array<ISocial | null>>([]);
  const defaultValues = useMemo(
    () => ({
      name: "",
      userId: "",
      address: "",
      memo: "",
      toothreeLinkedId: "",
    }),
    []
  );
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    clearErrors,
    setValue,
    reset,
    watch,
  } = useForm<RegistrationForm>({
    defaultValues,
  });

  const handleOnSubmit = async (e: any) => {
    const data: any = e;
    data.name = data.name.trim();
    data.address = data.address.trim();
    setValue("name", data.name.trim());
    setValue("address", data.address.trim());

    if (!data.name) {
      setError("name", {
        message: "The field is required",
      });
      return;
    }

    // if (!data.address) {
    //     setError("address", {
    //         message: "The field is required",
    //     });
    //     return;
    // }

    if (data.address && !Web3.utils.isAddress(data.address)) {
      setError("address", {
        message: "Address is invalid",
      });
      return;
    }

    await onSubmit(data);
  };

  const toothreeLinkedId = watch("toothreeLinkedId");

  const fetchUserList = useCallback(async () => {
    try {
      const params = removeEmptyElementFromObj({
        keyword: toothreeLinkedId,
        page: 1,
        take: memberListFilter.size,
        sortBy: memberListFilter.sortBy as TUserSortBy,
        direction: memberListFilter.direction as "ASC" | "DESC",
        filter_type: memberListFilter.user as "all" | "sgt" | "srt" | "sanctions",
        date_type: memberListFilter.date_type as "Signup" | "Login",
        start_date: memberListFilter.fromDate,
        end_date: memberListFilter.toDate,
        search_by: memberListFilter.searchBy,
        isExist: true,
      });

      const res = await userAPI.getUserList({ ...params });
      return {
        total: Number(res.data.data.total),
        data: res.data.data.data.map((item) => {
          // switch (memberListFilter.searchBy) {
          //   case "id":
          //     return {
          //       value: item.id,
          //       label: item.email || item.social?.socialId || null,
          //     };
          //   case "ref":
          //     return {
          //       value: item.id,
          //       label: item.publisherId,
          //     };
          //   case "ip":
          //     return {
          //       value: item.id,
          //       label: item.ipSignup,
          //     };
          //   case "pid":
          //     return {
          //       value: item.id,
          //       label: (item.userToomics?.userToomicsId || "").toString() || null,
          //     };
          //   default:
          //     return {
          //       value: item.id,
          //       label: item.email,
          //     };
          // }
        }),
        social: [],
        // social: memberListFilter.searchBy === "id" && res.data.users.map((item) => item.social),
      };
    } catch {
      return null;
    }
  }, [memberListFilter, toothreeLinkedId]);

  useEffect(() => {
    if (author) {
      setValue("name", author.name.trim());
      if (author.user) {
        setValue("userId", String(author.userId));
        setValue(
          "toothreeLinkedId",
          author?.user.email || (author?.user?.social?.socialId as string)
        );
      }

      if (author.address) {
        setValue("address", author.address.trim());
      }

      setValue("memo", author.memo);
    }
    return () => {
      reset(defaultValues);
    };
  }, [author, defaultValues, reset, setValue]);

  const handleSearchtoothreeLinkedId = useCallback(async () => {
    setIsVisible(true);
    const dataCallback = await fetchUserList();
    // if (!dataCallback || !dataCallback.data) return;
    // if (!memberListFilter || memberListFilter.searchBy !== "id")
    //   setSuggestList([...new Set(dataCallback.data)]);
    // else setSuggestList(dataCallback.data);
    // if (!dataCallback.social) return;
    // setSocialList(dataCallback.social);
  }, [fetchUserList, memberListFilter]);

  const handleSelectToothreeLinkedId = useCallback(
    (id: string, title: string | null) => {
      setValue("userId", id);
      setValue("toothreeLinkedId", title as string);
      setIsVisible(false);
    },
    [setValue]
  );

  useEffect(() => {
    (async () => {
      // const dataCallback = await fetchUserList();
      // if (!dataCallback || !dataCallback.data) return;
      // if (!memberListFilter || memberListFilter.searchBy !== "id")
      //   setSuggestList([...new Set(dataCallback.data)]);
      // else setSuggestList(dataCallback.data);
      // if (!dataCallback.social) return;
      // setSocialList(dataCallback.social);
    })();
  }, [fetchUserList, memberListFilter, toothreeLinkedId]);

  useEffect(() => {
    if (toothreeLinkedId.length <= 0) {
      setIsVisible(false);
      setValue("userId", "");
    }
  }, [toothreeLinkedId]);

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
      key="TOO3 Linked Id"
      title="TOO3 Linked Id"
      item={
        <Controller
          name="toothreeLinkedId"
          control={control}
          render={({ field }) => (
            <div className="flex items-center gap-2">
              <div className="w-1/2" ref={rSearchRef}>
                <div className="relative">
                  <Input {...field} className="input-border input-sm w-full" />
                  {isVisible && (
                    <div className="shadow-[0px_4px_20px_rgba(0,0,0,0.08)] bg-white absolute rounded-[10px] w-[253px] z-10 mt-1">
                      {suggestList.length > 0 ? (
                        <>
                          {suggestList.slice(0, 5).map((item, index) => {
                            return (
                              <div key={index} className={item ? "" : "hidden"}>
                                {item && (
                                  <div
                                    className={cn(
                                      "mt-1 px-4 py-[10px] text-[14px] leading-5 text-[#171717]/90",
                                      "hover:bg-[rgba(23,23,23,0.07)] cursor-pointer",
                                      "flex flex-row items-center justify-start gap-2"
                                    )}
                                    onClick={() =>
                                      handleSelectToothreeLinkedId(item.value, item.label)
                                    }
                                  >
                                    <div className="w-[27px] h-[27px]">
                                      {socialList[index] && (
                                        <div
                                          className={
                                            listLoginSNS.find(
                                              (ele) => ele.type === socialList[index]?.type
                                            )?.class
                                          }
                                        >
                                          {
                                            listLoginSNS.find(
                                              (ele) => ele.type === socialList[index]?.type
                                            )?.icon
                                          }
                                        </div>
                                      )}
                                    </div>
                                    <pre className="font-primary whitespace-nowrap text-ellipsis overflow-hidden">
                                      {item.label}
                                    </pre>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </>
                      ) : (
                        <div className="my-7 flex flex-col items-center justify-center">
                          <FolderIcon className="w-[55px]" />
                          <div className="mt-2 text-[#171717] opacity-30 text-[14px] leading-5">
                            No Data
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <Button
                type="button"
                className="btn btn-md btn-primary"
                disabled={!field.value}
                onClick={handleSearchtoothreeLinkedId}
              >
                Search
              </Button>
            </div>
          )}
        />
      }
    />,
    <FormGrid.Column
      key="Wallet Address"
      title="Wallet Address"
      item={
        <Controller
          name="address"
          control={control}
          // rules={{ required: "The field is required" }}
          render={({ field }) => (
            <div>
              <Input
                {...field}
                className={cn("input-border input-sm w-1/2", errors.address && "!border-red-400")}
              />
              {errors.address && <p className="text-red-400">{errors.address.message}</p>}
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
      setValue("name", name.trim());
      try {
        const res = await authorApi.checkAuthorNameDidExist(name.trim());
        if (res.data === false) {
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
      } catch {
        setError("name", {
          message: "Failed to check",
        });
      }
    },
    [clearErrors, dispatch, setError, setValue]
  );

  useEffect(() => {
    const handleClickOutside = (event: Event) => {
      if (rSearchRef.current && !rSearchRef.current?.contains(event.target as Node)) {
        setIsVisible(false);
      }
    };
    document.addEventListener("click", handleClickOutside, true);

    return () => {
      document.removeEventListener("click", handleClickOutside, true);
    };
  }, []);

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
