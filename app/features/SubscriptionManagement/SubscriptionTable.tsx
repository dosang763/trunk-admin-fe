import PlusIcon from "../../../public/svg/plus-icon.svg";

import { Button } from "@/app/components/bases/Button";
import Table, { IColumn } from "@/app/components/commons/Table";
import { ISubscriptionManagementState } from "./types";
import { Input } from "@/app/components/bases/Input";
import { useAppDispatch } from "@/app/hooks/common";
import { subscriptionActions, subscriptionAsyncActions } from "./subscriptionSlice";
import { modalSliceActions } from "../modal/modal";
import { STATUS } from "@/app/utils/enum";
import { formatDate } from "@/app/utils/formatDate";
import classNames from "classnames";
import useSubscription from "./useSubscription";
import { toastMessageActions } from "../toastMessage/toastMessageSlice";
import { languageManagementAsyncActions } from "../admin/languageManagementSlice";
import { validateRequiredFields } from "@/app/utils/utils";

interface SubscriptionTableProps {
  title: string;
  currency: string;
}
const SubscriptionTable = ({ title, currency }: SubscriptionTableProps) => {
  const dispatch = useAppDispatch();
  const { subscriptionList, loading } = useSubscription();
  const listData = subscriptionList.filter(
    (item) => item.action !== "delete" && item.currency?.toLowerCase() === currency.toLowerCase()
  );

  const columns: IColumn<ISubscriptionManagementState>[] = [
    {
      title: "Product",
      dataIndex: "name",
      render: (value, item) => {
        return item?.action === "add" ? (
          <Input
            value={value as string}
            onChange={(e) => {
              if (item?.id) onChangeValue(item?.id, e.target.value, "name");
            }}
            className="border-2 h-[36px] px-2 min-w-0 w-full"
          />
        ) : (
          (value as string)
        );
      },
    },
    {
      title: "usagePeriod",
      dataIndex: "durationDays",
      render: (value, item) => {
        return item?.action === "add" ? (
          <Input
            value={value as string}
            onChange={(e) => {
              if (item?.id) {
                onChangeValue(item?.id, e.target.value, "durationDays");
              }
            }}
            onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
            className="border-2 h-[36px] px-2 min-w-0 w-full"
          />
        ) : (
          (value as string)
        );
      },
    },
    {
      title: `Price(${currency.toUpperCase()})`,
      dataIndex: "price",
      render: (value, item) => {
        return item?.action === "add" ? (
          <Input
            value={value as string}
            onChange={(e) => {
              if (item?.id) onChangeValue(item?.id, e.target.value, "price");
            }}
            inputMode="decimal"
            onKeyPress={(e) => {
              const isNumber = /[0-9]/.test(e.key);
              const isDot = e.key === ".";
              const value = e.currentTarget.value;
              const alreadyHasDot = value.includes(".");
              const isDotAtStart = value === "";
              if (!isNumber && (!isDot || alreadyHasDot || isDotAtStart)) {
                e.preventDefault();
              }
            }}
            className="border-2 h-[36px] px-2 min-w-0 w-full"
          />
        ) : (
          (value as string)
        );
      },
    },
    {
      title: "Info",
      dataIndex: "description",
      render: (value, item) => {
        return item?.action === "add" ? (
          <textarea
            value={value as string}
            onChange={(e) => {
              if (item?.id) onChangeValue(item?.id, e.target.value, "description");
            }}
            className="border-2 h-[36px] px-2 py-1 min-w-0 w-full"
          />
        ) : (
          (value as string)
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
            {!(item?.action === "add") ? (
              <Button
                className="btn btn-md btn-primary"
                onClick={() => item?.id && handleOnOpenModalDeleteLanguage(item?.id)}
              >
                Delete
              </Button>
            ) : (
              <Button
                className="btn btn-md btn-third"
                onClick={() => {
                  if (
                    validateRequiredFields({
                      id: item?.id,
                      name: item?.name,
                      description: item?.description,
                      price: item?.price,
                      durationDays: item?.durationDays,
                    })
                  ) {
                    handleRegister(item?.id);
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

  const handleRegister = (id: number) => {
    dispatch(subscriptionActions.registerSubscription({ id }));
  };
  const handleAdd = () => {
    const maxId = Math.max(...subscriptionList.map((item) => item.id));
    dispatch(
      subscriptionActions.createNewSubscription({
        id: maxId + 1,
        name: "",
        description: "",
        price: "",
        durationDays: undefined,
        currency,
        status: STATUS.INACTIVE,
        discountPrice: 0,
        isPopular: false,
      })
    );
  };
  const onChangeValue = (
    id: number,
    value: unknown,
    fieldName: keyof ISubscriptionManagementState
  ) => {
    dispatch(subscriptionActions.changeFieldOfSubscription({ id, fieldName, value }));
  };
  const handleOnDeleteBtnClicked = (id: number) => {
    dispatch(subscriptionActions.deleteLocalSubscription({ id }));
  };
  const handleConfirmToInActive = (id: number) => {
    onChangeValue(id, STATUS.INACTIVE, "status");
  };
  const handleConfirmToActive = (id: number) => {
    onChangeValue(id, STATUS.ACTIVE, "status");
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
      handleConfirmToActive(id);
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
  const handleSubmitUpdate = async () => {
    try {
      const listFinal = subscriptionList.filter((item) => item.action !== "add");
      const listEdit = listFinal.filter((item) => item.action === "edit");
      const listDelete = listFinal.filter((item) => item.action === "delete").map((i) => i.id);
      const listRegister = listFinal
        .filter((item) => item.action === "registered")
        .map((i) => ({
          ...i,
          status: STATUS.ACTIVE,
        }));
      const promises = [] as unknown[];
      if (listEdit.length) {
        listEdit.forEach((i) => {
          promises.push(
            dispatch(
              subscriptionAsyncActions.updateSubscription({
                id: i.id,
                name: i.name,
                description: i.description,
                currency: i.currency.toUpperCase(),
                status: i.status,
                price: Number(i.price),
                durationDays: Number(i.durationDays),
              })
            ).unwrap()
          );
        });
      }
      if (listRegister.length) {
        listRegister.forEach(({ id: _, ...i }) => {
          promises.push(
            dispatch(
              subscriptionAsyncActions.createSubscription({
                ...i,
                price: Number(i.price),
                durationDays: Number(i.durationDays),
              })
            ).unwrap()
          );
        });
      }
      if (listDelete.length) {
        listDelete.forEach((i) => {
          promises.push(dispatch(subscriptionAsyncActions.deleteSubscription(i)).unwrap());
        });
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
      dispatch(languageManagementAsyncActions.fetchLanguageManagement());
      dispatch(subscriptionAsyncActions.getSubscriptionList());
    } catch (err) {
      console.error("Update Language Error:", err);
    }
  };
  return (
    <div className="border p-5 rounded-lg">
      <div className="flex flex-row items-center justify-between">
        <div className="text-[28px] font-bold">{title}</div>
        <div className="flex flex-row items-center gap-2">
          <Button className="btn btn-primary btn-md" onClick={handleSubmitUpdate}>
            Update
          </Button>
          <Button className="btn btn-secondary btn-md" onClick={handleAdd}>
            <PlusIcon /> Add
          </Button>
        </div>
      </div>
      <Table
        columns={columns}
        data={listData}
        customDisplayData="flex flex-row items-center justify-start"
        loading={loading}
        showPagination={false}
      />
    </div>
  );
};

export default SubscriptionTable;
