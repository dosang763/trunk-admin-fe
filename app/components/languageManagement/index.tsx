import {
  languageManagementActions,
  languageManagementAsyncActions,
} from "@/app/features/admin/languageManagementSlice";
import { modalSliceActions } from "@/app/features/modal/modal";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { ILanguageManagementState, TItemLanguageSupportData } from "@/app/shared/types/adminLanguage.type";
import { STATUS } from "@/app/utils/enum";
import { formatDate } from "@/app/utils/formatDate";
import classNames from "classnames";
import _ from "lodash";
import { useEffect } from "react";
import PlusIcon from "../../../public/svg/plus-icon.svg";
import { Button } from "../bases/Button";
import RadioButton from "../bases/RadioButton";
import SelectBox from "../bases/SelectBox";
import DefaultHeader from "../commons/DefaultHeader";
import Table, { IColumn } from "../commons/Table";

const LanguageManagement = () => {
  const dispatch = useAppDispatch();
  const { languagesDefaults, loading, fetchListLanguageSupport } = useAppSelector(
    (state) => state.languageManagement
  );
  const languageList = fetchListLanguageSupport.filter((item) => item.action !== "delete");
  const SupportedLanguageOptions = languagesDefaults.map((item) => {
    return {
      label: item.displayName,
      value: item.code,
    };
  });

  const CurrencyOptions = _.uniqBy(
    fetchListLanguageSupport.map((item) => ({
      label: item.currency,
      value: item.currency,
    })),
    "value"
  );

  const columns: IColumn<TItemLanguageSupportData>[] = [
    {
      title: "Language",
      dataIndex: "value",
      render: (value, item) => {
        return item?.action === "add" ? (
          <SelectBox
            onChange={(value) => {
              if (item?.id) {
                onChangeValue(item?.id, value, "value");
                onChangeValue(
                  item?.id,
                  SupportedLanguageOptions.find((opt) => opt.value === value)?.label,
                  "name"
                );
              }
            }}
            defaultValue={SupportedLanguageOptions.find((opt) => opt.value === value)?.value}
            options={SupportedLanguageOptions}
            customClassName="text-[14px] !w-[210px]"
            placeholder="Language"
            maxHeightDropdown="max-h-[200px]"
          />
        ) : (
          item?.name
        );
      },
    },
    {
      title: "Currency",
      dataIndex: "currency",
      render: (value, item) => {
        return item?.action === "add" ? (
          <SelectBox
            onChange={(value) => {
              if (item?.id) onChangeValue(item?.id, value, "currency");
            }}
            defaultValue={CurrencyOptions.find((opt) => opt.value === value)?.value}
            options={CurrencyOptions}
            customClassName="text-[14px] w-auto"
            placeholder="Currency"
            maxHeightDropdown="max-h-[200px]"
          />
        ) : (
          String(value)?.toUpperCase()
        );
      },
    },
    {
      title: "Subscription",
      dataIndex: "isSubscription",
      render: (value, item) => {
        return (
          <div className="flex flex-row gap-3">
            <RadioButton
              checked={value === true}
              data-value={true}
              onClick={(e) =>
                item?.id
                  ? onChangeValue(
                    item?.id,
                    true,
                    "isSubscription"
                  )
                  : null
              }
            >
              ON
            </RadioButton>
            <RadioButton
              checked={value === false}
              data-value={false}
              onClick={(e) =>
                item?.id
                  ? onChangeValue(
                    item?.id,
                    false,
                    "isSubscription"
                  )
                  : false
              }
            >
              OFF
            </RadioButton>
          </div>
        );
      },
    },
    {
      title: "Coins",
      dataIndex: "isCoins",
      render: (value, item) => {
        return (
          <div className="flex flex-row gap-3">
            <RadioButton
              checked={value === true}
              data-value={true}
              onClick={(e) =>
                item?.id
                  ? onChangeValue(
                    item?.id,
                    true,
                    "isCoins"
                  )
                  : null
              }
            >
              ON
            </RadioButton>
            <RadioButton
              checked={value === false}
              data-value={false}
              onClick={(e) =>
                item?.id
                  ? onChangeValue(
                    item?.id,
                    false,
                    "isCoins"
                  )
                  : null
              }
            >
              OFF
            </RadioButton>
          </div>
        );
      },
    },
    {
      title: "Date of Registration",
      dataIndex: "createdAt",
      render: (value) => {
        if (!value) return "";
        return formatDate(value as string);
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      render: (status, item) => {
        return (
          <Button
            className={classNames("btn btn-md", {
              "btn-primary": status === STATUS.ACTIVE,
              "btn-third": status === STATUS.INACTIVE,
            })}
            onClick={() => {
              if (item?.id) handleOpenConfirmChangeStatus(item?.id, status as STATUS);
            }}
            disabled={item?.name === "English"}
          >
            {status === STATUS.ACTIVE ? "Active" : "Inactive"}
          </Button>
        );
      },
    },
    {
      title: "Delete/Add",
      render: (_text, item) => {
        return (
          <>
            {!(item?.action === "add") ? (
              <Button
                className="btn btn-md btn-primary"
                onClick={() => item?.id && handleOnOpenModalDeleteLanguage(item?.id)}
                disabled={item?.name === "English"}
              >
                Delete
              </Button>
            ) : (
              <Button
                className="btn btn-md btn-third"
                onClick={() => {
                  if (item.id && item.value && item.currency) {
                    handleRegisterLanguage(item?.id);
                  }
                }}
              >
                Register
              </Button>
            )}
          </>
        );
      },
    },
  ];

  const handleRegisterLanguage = (id: number) => {
    dispatch(languageManagementActions.registerLanguage({ id }));
  };

  const onChangeValue = (id: number, value: unknown, fieldName: keyof ILanguageManagementState) => {
    dispatch(languageManagementActions.changeFieldOfLanguage({ id, fieldName, value }));
  };

  const handleAddLanguage = () => {
    dispatch(
      languageManagementActions.createNewLanguage({
        id: (fetchListLanguageSupport[fetchListLanguageSupport.length - 1]?.id || 0) + 1,
        value: "",
        name: "",
        currency: "",
        currencySymbol: "",
        currencyName: "",
        isDefault: false,
        order: fetchListLanguageSupport.length + 1,
        isSubscription: false,
        isCoins: false,
        status: STATUS.INACTIVE,
        createdAt: "",
        updatedAt: "",
        deletedAt: "",
        code: "",
        locale: "",
        action: "add"
      })
    );
  };

  const handleOnDeleteBtnClicked = (id: number) => {
    dispatch(languageManagementActions.deleteLocalLanguage({ id }));
  };

  const handleConfirmToInActive = (id: number) => {
    onChangeValue(id, STATUS.INACTIVE, "status");
  };

  const handleOnOpenModalDeleteLanguage = (id: number) => {
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/confirm",
        title: "Are you sure you want to delete this record?",
        onActionHandler: () => handleOnDeleteBtnClicked(id),
        confirmText: "Delete",
      })
    );
  };

  const handleOpenConfirmChangeStatus = (id: number, status: STATUS) => {
    if (status === STATUS.INACTIVE) {
      onChangeValue(id, STATUS.ACTIVE, "status");
      return;
    }
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/confirm",
        content: "Would you like to change the status to Inactive?",
        onActionHandler: () => handleConfirmToInActive(id),
        confirmText: "Confirm",
        cancelText: "Cancel",
        customClassnameContent: "font-bold text-[#171717]",
      })
    );
  };

  const handleSubmitUpdateLanguage = async () => {
    try {
      const listFinal = fetchListLanguageSupport.filter((item) => item.action !== "add");
      const listEdit = listFinal.filter((item) => item.action === "edit");
      const listDelete = listFinal.filter((item) => item.action === "delete").map((i) => i.id);
      const listRegister = listFinal
        .filter((item) => item.action === "registered")
        .map((i) => ({
          ...i,
          language: i.name.trim(),
          code: i.value,
          status: STATUS.ACTIVE,
        }));
      const promises = [];
      if (listEdit.length) {
        promises.push(
          dispatch(
            languageManagementAsyncActions.updateLanguageManagement({ languages: listEdit })
          ).unwrap()
        );
      }
      if (listRegister.length) {
        promises.push(
          dispatch(
            languageManagementAsyncActions.createLanguageManagement({ languages: listRegister })
          ).unwrap()
        );
      }
      if (listDelete.length) {
        promises.push(
          dispatch(
            languageManagementAsyncActions.deleteMultiLanguageManagement({ ids: listDelete })
          ).unwrap()
        );
      }
      if (!promises.length) return;
      await Promise.all(promises);
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Changes saved",
          description: "All your changes have been saved.",
          type: "success",
        })
      );
      dispatch(languageManagementAsyncActions.fetchListLanguageSupport());
    } catch (err) {
      console.error("Update Language Error:", err);
    }
  };

  useEffect(() => {
    dispatch(languageManagementAsyncActions.fetchListLanguagesDefaults());
  }, [dispatch]);

  useEffect(() => {
    dispatch(languageManagementAsyncActions.fetchListLanguageSupport());
  }, [dispatch]);

  return (
    <>
      <DefaultHeader title="Admin > System Configuration > Language Management" />
      <div className="px-8 py-8">
        <div className="flex flex-row items-center justify-between">
          <div className="text-[28px] font-bold">Language Management</div>
          <div className="flex flex-row items-center gap-2">
            <Button className="btn btn-primary btn-md" onClick={handleSubmitUpdateLanguage}>
              Update
            </Button>
            <Button className="btn btn-secondary btn-md" onClick={handleAddLanguage}>
              <PlusIcon /> Add
            </Button>
          </div>
        </div>
        <Table
          columns={columns}
          data={languageList}
          customDisplayData="flex flex-row items-center justify-start"
          loading={loading}
          showPagination={false}
          customClassForWrapper={"overflow-visible"}
        />
      </div>
    </>
  );
};

export default LanguageManagement;
