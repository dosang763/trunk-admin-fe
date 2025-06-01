import { useState } from "react";
import { Button } from "../bases/Button";
import DefaultHeader from "../commons/DefaultHeader";
import Table, { IColumn } from "../commons/Table";
import PlusIcon from "../../../public/svg/plus-icon.svg";
import { ILanguageAdminForm } from "@/app/shared/types/adminLanguage.type";
import { STATUS } from "@/app/utils/enum";
import classNames from "classnames";
import RadioButton from "../bases/RadioButton";
import { formatDate } from "@/app/utils/formatDate";
import { useAppDispatch } from "@/app/hooks/common";
import { modalSliceActions } from "@/app/features/modal/modal";
import { Input } from "../bases/Input";

const LanguageManagement = () => {
  const dispatch = useAppDispatch();

  const columns: IColumn<ILanguageAdminForm>[] = [
    {
      title: "Language",
      dataIndex: "lang",
      render: (value, item) => {
        return item?.isEditing ? (
          <Input
            value={value as string}
            onChange={(e) => {
              if (item?.langId) onChangeValue(item?.langId, e.target.value, "lang");
            }}
            className="border"
          />
        ) : (
          value
        );
      },
    },
    {
      title: "Currency",
      dataIndex: "currency",
      render: (value, item) => {
        return item?.isEditing ? (
          <Input
            value={value as string}
            onChange={(e) => {
              if (item?.langId) onChangeValue(item?.langId, e.target.value, "currency");
            }}
            className="border"
          />
        ) : (
          value
        );
      },
    },
    {
      title: "Subscription",
      dataIndex: "subscription",
      render: (value, item) => {
        return (
          <div className="flex flex-row gap-3">
            <RadioButton
              checked={value === "0"}
              data-value={0}
              onClick={(e) =>
                item?.langId
                  ? onChangeValue(
                      item?.langId,
                      e.currentTarget.getAttribute("data-value"),
                      "subscription"
                    )
                  : null
              }
            >
              ON
            </RadioButton>
            <RadioButton
              checked={value === "1"}
              data-value={1}
              onClick={(e) =>
                item?.langId
                  ? onChangeValue(
                      item?.langId,
                      e.currentTarget.getAttribute("data-value"),
                      "subscription"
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
      title: "Coins",
      dataIndex: "coins",
      render: (value, item) => {
        return (
          <div className="flex flex-row gap-3">
            <RadioButton
              checked={value === "0"}
              data-value={0}
              onClick={(e) =>
                item?.langId
                  ? onChangeValue(item?.langId, e.currentTarget.getAttribute("data-value"), "coins")
                  : null
              }
            >
              ON
            </RadioButton>
            <RadioButton
              checked={value === "1"}
              data-value={1}
              onClick={(e) =>
                item?.langId
                  ? onChangeValue(item?.langId, e.currentTarget.getAttribute("data-value"), "coins")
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
      dataIndex: "date",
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
              if (item?.langId) handleOpenConfirmChangeStatus(item?.langId, status as STATUS);
            }}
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
            {!item?.isEditing ? (
              <Button
                className="btn btn-md btn-primary"
                onClick={handleOnOpenModalDeleteLanguage.bind(null, item)}
              >
                Delete
              </Button>
            ) : (
              <Button
                className="btn btn-md btn-third"
                //   onClick={() => handleEditLanguage(item?.id)}
              >
                Register
              </Button>
            )}
          </>
        );
      },
    },
  ];

  const [languageList, setLanguageList] = useState<ILanguageAdminForm[]>([
    {
      langId: 1,
      lang: "English",
      currency: "USD",
      subscription: "0",
      coins: "1",
      date: new Date().toLocaleDateString(),
      status: STATUS.ACTIVE,
    },
  ]);

  const onChangeValue = (id: number, value: unknown, fieldName: keyof ILanguageAdminForm) => {
    setLanguageList((prev) => {
      return prev.map((item) => {
        if (item.langId === id) {
          return { ...item, [fieldName]: value };
        }
        return item;
      });
    });
  };

  const handleAddLanguage = () => {
    setLanguageList((prev) => [
      ...prev,
      {
        langId: (prev[prev.length - 1].langId || 0) + 1,
        lang: "",
        currency: "",
        subscription: "0",
        coins: "0",
        date: "",
        status: STATUS.INACTIVE,
        isEditing: true,
      },
    ]);
  };

  const handleOnOpenModalDeleteLanguage = (lang?: ILanguageAdminForm) => {
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/confirm",
        title: "Are you sure you want to delete this record?",
        // onActionHandler: () => handleOnDeleteBtnClicked(event),
        confirmText: "Delete",
      })
    );
  };

  const handleOpenConfirmChangeStatus = (id: number, status: STATUS) => {
    if (status === STATUS.INACTIVE) return;
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/confirm",
        content: "Would you like to change the status to Inactive?",
        // onActionHandler: () => handleChangeEpisodeStatus(id),
        confirmText: "Confirm",
        cancelText: "Cancel",
        customClassnameContent: "font-bold text-[#171717]",
      })
    );
  };

  return (
    <>
      <DefaultHeader title="Admin > System Configuration > Language Management" />
      <div className="px-8 py-8">
        <div className="flex flex-row items-center justify-between">
          <div className="text-[28px] font-bold">Language Management</div>
          <div className="flex flex-row items-center gap-2">
            <Button
              className="btn btn-primary btn-md"
              // onClick={() =>
              //   router.push(
              //     `/user-management/member-list/member-details?email=${encodeURIComponent(
              //       String(item?.email)
              //     )}&id=${item?.id}`
              //   )
              // }
            >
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
          // textNoDataSearch="No user account found for this search"
          // handleChangePage={handleChangePage}
          // filter={memberListFilter}
          // handleChangeItemPerPage={handleChangeItemPerPage}
          // handleSort={handleSortTable}
          customDisplayData="flex flex-row items-center justify-start"
          // loading={loading}
        />
      </div>
    </>
  );
};

export default LanguageManagement;
