import { useEffect } from "react";
import { Button } from "../bases/Button";
import DefaultHeader from "../commons/DefaultHeader";
import Table, { IColumn } from "../commons/Table";
import PlusIcon from "../../../public/svg/plus-icon.svg";
import { ILanguageAdminForm } from "@/app/shared/types/adminLanguage.type";
import { STATE_ON_OFF, STATUS } from "@/app/utils/enum";
import classNames from "classnames";
import RadioButton from "../bases/RadioButton";
import { formatDate } from "@/app/utils/formatDate";
import { useAppDispatch, useAppSelector } from "@/app/hooks/common";
import { modalSliceActions } from "@/app/features/modal/modal";
import { Input } from "../bases/Input";
import {
  languageManagementActions,
  languageManagementAsyncActions,
} from "@/app/features/admin/languageManagementSlice";

const LanguageManagement = () => {
  const dispatch = useAppDispatch();
  const { languageManagementList, languageAddNew } = useAppSelector(
    (state) => state.languageManagement
  );
  const languageList = [...languageManagementList, ...languageAddNew];
  const columns: IColumn<ILanguageAdminForm>[] = [
    {
      title: "Language",
      dataIndex: "value",
      render: (value, item) => {
        return item?.isEditing ? (
          <Input
            value={value as string}
            onChange={(e) => {
              if (item?.id) onChangeValue(item?.id, e.target.value, "value");
            }}
            className="border-2 h-[36px] px-2 min-w-0 w-full"
          />
        ) : (
          (value as string)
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
              if (item?.id) onChangeValue(item?.id, e.target.value, "currency");
            }}
            className="border-2 h-[36px] px-2 min-w-0 w-full"
          />
        ) : (
          (value as string)
        );
      },
    },
    {
      title: "Subscription",
      dataIndex: "subscriptionStatus",
      render: (value, item) => {
        return (
          <div className="flex flex-row gap-3">
            <RadioButton
              checked={value === STATE_ON_OFF.ON}
              data-value={STATE_ON_OFF.ON}
              onClick={(e) =>
                item?.id
                  ? onChangeValue(
                      item?.id,
                      e.currentTarget.getAttribute("data-value"),
                      "subscriptionStatus"
                    )
                  : null
              }
            >
              ON
            </RadioButton>
            <RadioButton
              checked={value === STATE_ON_OFF.OFF}
              data-value={STATE_ON_OFF.OFF}
              onClick={(e) =>
                item?.id
                  ? onChangeValue(
                      item?.id,
                      e.currentTarget.getAttribute("data-value"),
                      "subscriptionStatus"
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
      dataIndex: "coinsStatus",
      render: (value, item) => {
        return (
          <div className="flex flex-row gap-3">
            <RadioButton
              checked={value === STATE_ON_OFF.ON}
              data-value={STATE_ON_OFF.ON}
              onClick={(e) =>
                item?.id
                  ? onChangeValue(
                      item?.id,
                      e.currentTarget.getAttribute("data-value"),
                      "coinsStatus"
                    )
                  : null
              }
            >
              ON
            </RadioButton>
            <RadioButton
              checked={value === STATE_ON_OFF.OFF}
              data-value={STATE_ON_OFF.OFF}
              onClick={(e) =>
                item?.id
                  ? onChangeValue(
                      item?.id,
                      e.currentTarget.getAttribute("data-value"),
                      "coinsStatus"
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

  const onChangeValue = (id: number, value: unknown, fieldName: keyof ILanguageAdminForm) => {
    dispatch(languageManagementActions.changeFieldOfLanguage({ id, fieldName, value }));
  };

  const handleAddLanguage = () => {
    dispatch(
      languageManagementActions.createNewLanguage({
        id: (languageAddNew[languageAddNew.length - 1]?.id || 0) + 1,
        value: "",
        currency: "",
        subscriptionStatus: STATE_ON_OFF.OFF,
        coinsStatus: STATE_ON_OFF.OFF,
        status: STATUS.INACTIVE,
      })
    );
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

  useEffect(() => {
    dispatch(languageManagementAsyncActions.fetchLanguageManagement());
  }, [dispatch]);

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
