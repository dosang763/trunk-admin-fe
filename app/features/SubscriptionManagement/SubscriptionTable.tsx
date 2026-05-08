import PlusIcon from "../../../public/svg/plus-icon.svg";

import AppTextWithTooltip from "@/app/components/bases/AppTextWithTooltip";
import { Button } from "@/app/components/bases/Button";
import { Input } from "@/app/components/bases/Input";
import { IColumn } from "@/app/components/commons/Table";
import { useAppDispatch } from "@/app/hooks/common";
import store from "@/app/store";
import { STATUS } from "@/app/utils/enum";
import { formatDate } from "@/app/utils/formatDate";
import { formatSmartNumber } from "@/app/utils/FormatNumber";
import { validateRequiredFields } from "@/app/utils/utils";
import { useRef } from "react";
import { closestCenter, DndContext, DragEndEvent } from "@dnd-kit/core";
import { arrayMove, SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import classNames from "classnames";
import { modalSliceActions } from "../modal/modal";
import { toastMessageActions } from "../toastMessage/toastMessageSlice";
import DraggableTable from "./DraggableTable";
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
  // Keep a local backup of row values when entering edit mode, so we can restore on cancel
  const editBackupsRef = useRef<Record<number, Partial<ISubscriptionManagementState>>>({});
  // Determine if any row is currently in edit mode to adjust Edit column width
  const isAnyEditing = subscriptionList.some((i) => i.action === "edit");

  const listData = [
    ...subscriptionList.filter(
      (item) => item.action !== "delete" && item.language === languageCode
    ),
  ].sort(
    (a, b) =>
      (typeof a.order === "number" ? a.order : Number.MAX_SAFE_INTEGER) -
      (typeof b.order === "number" ? b.order : Number.MAX_SAFE_INTEGER)
  );

  const columns: IColumn<ISubscriptionManagementState>[] = [
    {
      title: "Product",
      dataIndex: "name",
      render: (value, item) => {
        return item?.action === "add" || item?.action === "edit" ? (
          <Input
            value={value as string}
            onChange={(e) => {
              if (item?.id) onHandleChangeValue(item?.id, e.target.value, "name");
            }}
            className="border-2 h-[36px] px-2 min-w-0 w-full"
          />
        ) : (
          <AppTextWithTooltip
            className="flex text-center content-center justify-center"
            text={value as string}
          />
        );
      },
    },

    {
      title: "Product Subheader",
      dataIndex: "subheader",
      render: (value, item) => {
        return item?.action === "add" || item?.action === "edit" ? (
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
        return item?.action === "add" || item?.action === "edit" ? (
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
          <div className="text-center">{`${value}%`}</div>
        );
      },
    },
    {
      title: "Pre-Discount Price",
      dataIndex: "originalPrice",
      render: (value, item) => {
        return item?.action === "add" || item?.action === "edit" ? (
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
              if (item?.id) {
                const nextDuration = e.target.value;
                onHandleChangeValue(item?.id, nextDuration, "duration");
                // Auto-calculate pricePerDuration when duration or price changes (add mode only)
                const priceNum = Number(item?.price);
                const durationNum = Number(nextDuration);
                const nextPPD = priceNum && durationNum ? String(priceNum / durationNum) : "";
                onHandleChangeValue(item?.id, nextPPD, "pricePerDuration");
              }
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
              if (item?.id) {
                const nextPrice = e.target.value;
                onHandleChangeValue(item?.id, nextPrice, "price");
                // Auto-calculate pricePerDuration when price changes (add mode only)
                // const priceNum = Number(nextPrice);
                // const durationNum = Number(item?.duration);
                // const nextPPD = priceNum && durationNum ? String(priceNum / durationNum) : "";
                // onHandleChangeValue(item?.id, nextPPD, "pricePerDuration");
              }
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
    // {
    //   title: `Price(${currency.toUpperCase()}) / Month`,
    //   dataIndex: "pricePerDuration",
    //   render: (value, item) => {
    //     // Always read-only; computed from price and duration
    //     const display = formatSmartNumber(value as string);
    //     return display || "-";
    //   },
    // },
    {
      title: `Price(${currency.toUpperCase()}) / Month`,
      dataIndex: "pricePerDuration",
      render: (value, item) => {
        return item?.action === "add" ? (
          <Input
            value={value as string}
            onChange={(e) => {
              if (item?.id)
                onHandleChangeValue(item?.id, Number(e.target.value), "pricePerDuration");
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
      width: "300px",
      render: (value, item) => {
        return item?.action === "add" || item?.action === "edit" ? (
          <textarea
            value={value as string}
            onChange={(e) => {
              if (item?.id) onHandleChangeValue(item?.id, e.target.value, "description");
            }}
            className="border-2 h-[36px] px-2 py-1 min-w-0 w-full"
          />
        ) : (
          <AppTextWithTooltip
            className="flex text-center content-center justify-center"
            text={value as string}
          />
        );
      },
      customClassTd: "max-w-[343px]",
    },
    {
      title: "Is Manual",
      dataIndex: "isManual",
      width: "100px",
      textAlign: "center",
      render: (value, item) => {
        const checked = Boolean(value);
        return item?.action === "add" ? (
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={checked}
              className="w-4 h-4 accent-[#171717]"
              onChange={(e) => {
                if (item?.id) {
                  onHandleChangeValue(item?.id, e.target.checked, "isManual");
                  if (!e.target.checked) onHandleChangeValue(item?.id, "", "planId");
                }
              }}
            />
          </label>
        ) : (
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={checked}
              readOnly
              className="w-4 h-4 accent-[#171717]"
            />
          </label>
        );
      },
    },
    {
      title: "Plan Id",
      dataIndex: "planId",
      width: "100px",
      textAlign: "center",
      render: (_, item) => {
        if (!item) return "";
        const defaultValue = item.livePlanId?.toString() || item.sanboxPlanId?.toString() || "";
        const isEditing = item?.action === "add" || (item?.action === "edit" && item?.isManual);
        const value: string = isEditing ? item.planId ?? defaultValue : defaultValue;
        return (item?.action === "add" && item?.isManual) ||
          (item?.action === "edit" && item?.isManual) ? (
          <Input
            value={value}
            onChange={(e) => {
              if (item?.id) {
                onHandleChangeValue(item?.id, e.target.value, "planId");
              }
            }}
            // onKeyPress={(e) => !/[0-9]/.test(e.key) && e.preventDefault()}
            className="border-2 h-[36px] px-2 min-w-0 w-full"
          />
        ) : (
          <AppTextWithTooltip
            className="flex text-center content-center justify-center"
            text={item?.isManual ? item.livePlanId || item.sanboxPlanId || item.planId : "-"}
          />
        );
      },
    },
    {
      title: "Date of Registration",
      dataIndex: "createdAt",
      width: "150px",
      textAlign: "left",
      render: (value) => {
        if (!value) return "";
        return formatDate(value as string);
      },
    },
    {
      title: "Status",
      dataIndex: "status",
      width: "100px",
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
      title: "Edit",
      width: isAnyEditing ? "180px" : "100px",
      customClassTd: isAnyEditing ? "!w-[180px]" : "w-[100px]",
      render: (_text, item) => {
        if (!item) return;
        const canEdit = !!item?.id && item.action !== "add" && item.action !== "registered";
        const canSave = validateRequiredFields({
          id: item?.id,
          name: item?.name,
          description: item?.description,
          price: item?.price,
          duration: item?.duration,
          originalPrice: item?.originalPrice,
          pricePerDuration: item?.pricePerDuration,
        });
        // When in edit mode, show Save + Cancel buttons
        if (item.action === "edit") {
          return (
            <div className="flex gap-2">
              <Button
                className="btn btn-md btn-third min-w-[60px]"
                disabled={!canSave}
                onClick={() => {
                  if (canSave) handleSaveEditItem(item);
                }}
              >
                Save
              </Button>
              <Button
                className="btn btn-md btn-secondary min-w-[60px]"
                onClick={() => {
                  if (item?.id) handleCancelEditItem(item.id);
                }}
              >
                Cancel
              </Button>
            </div>
          );
        }
        if (item.action === "registered")
          return (
            <Button
              className="btn btn-md btn-primary min-w-[60px]"
              onClick={() => {
                if (item?.id) {
                  // Backup current values before switching to edit
                  editBackupsRef.current[item.id] = {
                    name: item.name,
                    subheader: item.subheader,
                    description: item.description,
                    status: item.status,
                    isPopular: item.isPopular,
                    discountRate: item.discountRate,
                    originalPrice: item.originalPrice,
                    pricePerDuration: item.pricePerDuration,
                    price: item.price,
                    duration: item.duration,
                    currency: item.currency,
                    languageId: item.languageId,
                    language: item.language,
                    order: item.order,
                    createdAt: item.createdAt,
                    updatedAt: item.updatedAt,
                    deletedAt: item.deletedAt,
                    action: item.action,
                    isManual: item.isManual,
                  };
                  onHandleChangeField(item.id, { action: "add" });
                }
              }}
            >
              Edit
            </Button>
          );
        return (
          <Button
            className="btn btn-md btn-primary min-w-[60px]"
            disabled={!canEdit}
            onClick={() => {
              if (canEdit && item?.id) {
                // Backup current values before switching to edit
                editBackupsRef.current[item.id] = {
                  name: item.name,
                  subheader: item.subheader,
                  description: item.description,
                  status: item.status,
                  isPopular: item.isPopular,
                  discountRate: item.discountRate,
                  originalPrice: item.originalPrice,
                  pricePerDuration: item.pricePerDuration,
                  price: item.price,
                  duration: item.duration,
                  currency: item.currency,
                  languageId: item.languageId,
                  language: item.language,
                  order: item.order,
                  createdAt: item.createdAt,
                  updatedAt: item.updatedAt,
                  deletedAt: item.deletedAt,
                  action: item.action,
                  isManual: item.isManual,
                };
                onHandleChangeField(item.id, { action: "edit" });
              }
            }}
          >
            Edit
          </Button>
        );
      },
    },
    {
      title: "Delete/Add",
      width: "120px",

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
    const maxOrder = listData.length
      ? Math.max(...listData.map((i) => (typeof i.order === "number" ? i.order : 0)))
      : 0;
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
        order: maxOrder + 1,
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
  const handleSaveEditItem = async (i: ISubscriptionManagementState) => {
    try {
      const isValid = validateRequiredFields({
        id: i?.id,
        name: i?.name,
        description: i?.description,
        price: i?.price,
        duration: i?.duration,
        originalPrice: i?.originalPrice,
        pricePerDuration: i?.pricePerDuration,
      });
      if (!isValid) return;
      await dispatch(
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
          isPopular: i.isPopular,
          originalPrice: Number(i.originalPrice),
          pricePerDuration: Number(i.pricePerDuration),
          planId: i.isManual ? i.planId : undefined,
        })
      ).unwrap();
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Changes saved",
          description: "Row updated successfully.",
          type: "success",
        })
      );
      // Clear backup for this row after successful save
      if (i?.id) delete editBackupsRef.current[i.id];
      await dispatch(subscriptionAsyncActions.getSubscriptionList()).unwrap();
    } catch (err: any) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: err.message,
          type: "danger",
        })
      );
    }
  };
  const handleCancelEditItem = (id: number) => {
    const backup = editBackupsRef.current[id];
    if (backup) {
      // Restore all backed-up fields and exit edit mode
      onHandleChangeField(id, { ...backup, action: backup.action });
      delete editBackupsRef.current[id];
    } else {
      // If no backup found, simply exit edit mode
      onHandleChangeField(id, { action: undefined });
    }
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
                isPopular: i.isPopular,
                originalPrice: Number(i.originalPrice),
                pricePerDuration: Number(i.pricePerDuration),
                planId: i.isManual ? i.planId : undefined,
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
                isManual: i.isManual,
                planId: i.isManual ? i.planId : undefined,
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
      await dispatch(subscriptionAsyncActions.getSubscriptionList()).unwrap();
      // After reload, persist order via reorder API using latest IDs for this language
      const refreshedList = store
        .getState()
        .subscription.subscriptionList.filter((item: any) => item.language === languageCode);
      const planIds = refreshedList
        .filter((i: any) => i.action !== "delete" && i.action !== "add")
        .map((i: any) => i.id);
      if (planIds.length) {
        await dispatch(subscriptionAsyncActions.reorderSubscriptionPlans(planIds)).unwrap();
      }
    } catch (err: any) {
      const errorData = err.message;
      dispatch(
        toastMessageActions.addToastMessage({
          title: errorData,
          type: "danger",
        })
      );
    }
  };
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      return;
    }

    // Determine current order of IDs for the visible list (same language, non-deleted)
    const ids = listData.map((item) => item.id);
    const oldIndex = ids.indexOf(Number(active.id));
    const newIndex = ids.indexOf(Number(over.id));
    if (oldIndex === -1 || newIndex === -1) return;

    // Compute new order after drag
    const newOrderedIds = arrayMove(ids, oldIndex, newIndex);

    // Persist the new positions to Redux store so the order is saved
    dispatch(
      subscriptionActions.reorderSubscriptionByLanguage({
        language: languageCode,
        orderedIds: newOrderedIds,
      })
    );

    // Call reorder API with server IDs only (exclude local 'add' items)
    const orderedPersistedIds = newOrderedIds.filter((id) => {
      const found = listData.find((x) => x.id === id);
      return found && found.action !== "add";
    });
    if (orderedPersistedIds.length) {
      dispatch(subscriptionAsyncActions.reorderSubscriptionPlans(orderedPersistedIds));
    }
  };

  return (
    <div className="border p-5 rounded-lg">
      <div className="flex flex-row items-center justify-between mb-8">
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

      <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext
          items={listData.map((item) => item.id.toString())}
          strategy={verticalListSortingStrategy}
        >
          <DraggableTable
            columns={columns}
            data={listData}
            isDraggable={true}
            loading={loading}
            customDisplayData="flex flex-row items-center justify-center"
            isDisplayHeaderCenter
          />
        </SortableContext>
      </DndContext>
    </div>
  );
};

export default SubscriptionTable;
