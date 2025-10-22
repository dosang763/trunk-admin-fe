import PlusIcon from "../../../public/svg/plus-icon.svg";

import { Button } from "@/app/components/bases/Button";
import { Input } from "@/app/components/bases/Input";
import Table, { IColumn } from "@/app/components/commons/Table";
import { useAppDispatch } from "@/app/hooks/common";
import { STATUS } from "@/app/utils/enum";
import { formatDate } from "@/app/utils/formatDate";
import { formatSmartNumber } from "@/app/utils/FormatNumber";
import { validateRequiredFields } from "@/app/utils/utils";
import classNames from "classnames";
import { modalSliceActions } from "../modal/modal";
import { toastMessageActions } from "../toastMessage/toastMessageSlice";
import { subscriptionActions, subscriptionAsyncActions } from "./subscriptionSlice";
import { ISubscriptionManagementState } from "./types";
import useSubscription from "./useSubscription";

interface SubscriptionTableProps {
  title: string;
  currency: string;
  languageId: number;
  languageCode: string;
}
const SubscriptionTable = ({
  title,
  currency,
  languageId,
  languageCode,
}: SubscriptionTableProps) => {
  const dispatch = useAppDispatch();
  const { subscriptionList, loading, onHandleChangeField, onHandleChangeValue } = useSubscription();
  const listData = subscriptionList.filter(
    (item) => item.action !== "delete" && item.language === languageCode
  );

  const calcOriginalPrice = (price: number, discountRate: number): number => {
    if (discountRate === 0) return price;
    return price / (1 - discountRate / 100);
  };

  const columns: IColumn<ISubscriptionManagementState>[] = [
    {
      title: "Product",
      dataIndex: "name",
      render: (value, item) => {
        return item?.action === "add" ? (
          <Input
            value={value as string}
            onChange={(e) => {
              if (item?.id) onHandleChangeValue(item?.id, e.target.value, "name");
            }}
            className="border-2 h-[36px] px-2 min-w-0 w-full"
          />
        ) : (
          (value as string)
        );
      },
    },

    {
      title: "Product Subheader",
      dataIndex: "subheader",
      render: (value, item) => {
        return item?.action === "add" ? (
          <Input
            value={value as string}
            onChange={(e) => {
              if (item?.id) {
                onHandleChangeValue(item?.id, e.target.value, "subheader");
              }
            }}
            // onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
            className="border-2 h-[36px] px-2 min-w-0 w-full"
          />
        ) : (
          (value as string) || "-"
        );
      },
    },
    {
      title: "Discount Rate",
      dataIndex: "discountRate",
      render: (value, item) => {
        return item?.action === "add" ? (
          <Input
            value={value as string}
            onChange={(e) => {
              if (item?.id) onHandleChangeValue(item?.id, e.target.value, "discountRate");
            }}
            onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
            className="border-2 h-[36px] px-2 min-w-0 w-full"
          />
        ) : !value ? (
          "-"
        ) : (
          <div className="text-center">
            {`${value}%`}
            <br />(
            {formatSmartNumber(
              calcOriginalPrice(Number(item?.price) || 0, Number(item?.discountRate) || 0).toFixed(
                2
              )
            )}
            )
          </div>
        );
      },
    },
    {
      title: "Pre-Discount Price",
      dataIndex: "originalPrice",
      render: (value, item) => {
        return item?.action === "add" ? (
          <Input
            value={value as string}
            onChange={(e) => {
              if (item?.id) onHandleChangeValue(item?.id, e.target.value, "originalPrice");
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
          <div className="text-center">{formatSmartNumber(value as string) || "-"}</div>
        );
      },
    },
    {
      title: "Usage Period (Month)",
      dataIndex: "duration",
      render: (value, item) => {
        return item?.action === "add" ? (
          <Input
            value={value as string}
            onChange={(e) => {
              if (item?.id) onHandleChangeValue(item?.id, e.target.value, "duration");
            }}
            onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
            className="border-2 h-[36px] px-2 min-w-0 w-full"
          />
        ) : (
          // <Input
          //   value={value as string}
          //   onChange={(e) => {
          //     if (item?.id) onHandleChangeValue(item?.id, e.target.value, "duration");
          //   }}
          //   inputMode="decimal"
          //   onKeyPress={(e) => {
          //     const isNumber = /[0-9]/.test(e.key);
          //     const isDot = e.key === ".";
          //     const value = e.currentTarget.value;
          //     const alreadyHasDot = value.includes(".");
          //     const isDotAtStart = value === "";
          //     if (!isNumber && (!isDot || alreadyHasDot || isDotAtStart)) {
          //       e.preventDefault();
          //     }
          //   }}
          //   className="border-2 h-[36px] px-2 min-w-0 w-full"
          // />
          <div className="text-center">{formatSmartNumber(value as string) || "-"}</div>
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
              if (item?.id) onHandleChangeValue(item?.id, e.target.value, "price");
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
          formatSmartNumber(value as string)
        );
      },
    },
    {
      title: `Price(${currency.toUpperCase()}) / Month`,
      dataIndex: "pricePerDuration",
      render: (value, item) => {
        return item?.action === "add" ? (
          <Input
            value={value as string}
            onChange={(e) => {
              if (item?.id) onHandleChangeValue(item?.id, e.target.value, "pricePerDuration");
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
          formatSmartNumber(value as string)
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
              if (item?.id) onHandleChangeValue(item?.id, e.target.value, "description");
            }}
            className="border-2 h-[36px] px-2 py-1 min-w-0 w-full"
          />
        ) : (
          (value as string)
        );
      },
      customClassTd: "max-w-[343px]",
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
        const checkValid = item?.id && item.action !== "add" && item.action !== "registered";
        return (
          <Button
            className={classNames("btn btn-md", {
              "btn-primary": status === STATUS.ACTIVE,
              "btn-third": status === STATUS.INACTIVE,
            })}
            disabled={!checkValid}
            onClick={() => {
              if (checkValid) handleOpenConfirmChangeStatus(item?.id, status as STATUS);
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
        const checkValid = validateRequiredFields({
          id: item?.id,
          name: item?.name,
          description: item?.description,
          price: item?.price,
          duration: item?.duration,
          originalPrice: item?.originalPrice,
          pricePerDuration: item?.pricePerDuration,
        });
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
                disabled={!checkValid}
                onClick={() => {
                  if (checkValid) {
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
        duration: 1,
        currency,
        status: STATUS.INACTIVE,
        isPopular: false,
        subheader: "",
        createdAt: "",
        updatedAt: "",
        deletedAt: "",
        action: "add",
        language: languageCode,
        languageId: languageId,
        originalPrice: "",
        pricePerDuration: "",
      })
    );
  };

  const handleOnDeleteBtnClicked = (id: number) => {
    dispatch(subscriptionActions.deleteLocalSubscription({ id }));
  };
  const handleConfirmToInActive = (id: number) => {
    onHandleChangeField(id, { status: STATUS.INACTIVE, action: "edit" });
  };
  const handleConfirmToActive = (id: number) => {
    onHandleChangeField(id, { status: STATUS.ACTIVE, action: "edit" });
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
                duration: Number(i.duration),
                discountRate: i.discountRate ? Number(i.discountRate) : undefined,
                subheader: i.subheader,
                languageId: i.languageId,
                originalPrice: Number(i.originalPrice),
                pricePerDuration: Number(i.pricePerDuration),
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
                name: i.name,
                description: i.description,
                currency: i.currency.toUpperCase(),
                status: i.status,
                price: Number(i.price),
                duration: Number(i.duration) ?? undefined,
                discountRate: i.discountRate ? Number(i.discountRate) : undefined,
                subheader: i.subheader,
                languageId: i.languageId,
                isPopular: i.isPopular,
                originalPrice: Number(i.originalPrice),
                pricePerDuration: Number(i.pricePerDuration),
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
      dispatch(subscriptionAsyncActions.getSubscriptionList());
    } catch (err: any) {
      const errorData = err.message;
      dispatch(
        toastMessageActions.addToastMessage({
          title: errorData,
          type: "danger",
        })
      );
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
        customDisplayData="flex flex-row items-center justify-center"
        loading={loading}
        showPagination={false}
        isDisplayHeaderCenter
      />
    </div>
  );
};

export default SubscriptionTable;
