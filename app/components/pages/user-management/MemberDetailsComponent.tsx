import { useCallback, useEffect, useState } from "react";

// import { adminActions } from "../../../features/admin/adminSlice";
import { detailBasicInfoActions } from "../../../features/detailBasicInfo/detailBasicInfoSlice";
// import { distributeNftActions } from "../../../features/distributeNft/distributeNftSlice";
import transactionAPI from "@/app/features/Transaction/transactionAPI";
import { Payment } from "@/app/features/qaCustomerService/qaCustomerServiceAPI";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import classNames from "classnames";
import { modalSliceActions } from "../../../features/modal/modal";
import { getBasicInfoMemberDetail, userActions } from "../../../features/user/userSlice";
import { useAppDispatch, useAppSelector } from "../../../hooks/common";
import AppLoading from "../../AppLoading";
import { Button } from "../../bases/Button";
import LoadingIcon from "../../icons/LoadingIcon";
import BasicInformation from "./BasicInformation";
import InquiryHistory from "./InquiryHistory";
import MemberSanctions from "./MemberSanctions";
import PurchaseInfo from "./PurchaseInfo";
import UsageHistory from "./UsageHistory";
import { IResponsePayment, useListenCancelRefundPayment } from "./useListenCancelRefundPayment";
export type TTabelName = {
  nftHistory: string;
  nftTransHistory: string;
  saleInformation: string;
  tokenList: string;
  tokenSwap: string;
  walletTransactionHistory: string;
  inquiryHistory: string;
  memberSanctions: string;
  contentHistory: string;
  paymentHistory: string;
};

export const TABLENAME: TTabelName = {
  nftHistory: "NFT History",
  nftTransHistory: "NFT Transaction History",
  saleInformation: "NFT Sales Information",
  tokenList: "Token List",
  tokenSwap: "Token Swap",
  walletTransactionHistory: "ENE Wallet Transaction History",
  inquiryHistory: "1:1 Q&A",
  memberSanctions: "Member Sanctions",
  contentHistory: "",
  paymentHistory: "Payment History",
};

interface Props {
  email?: string | string[];
  id?: string | string[];
}

const MemberDetails = ({ email, id }: Props) => {
  const dispatch = useAppDispatch();
  const {
    memberDetail,
    // nftHistory,
    // nftHistoryFilter,
    // nftTransHistory,
    // saleInformation,
    // tokenSwap,
    // tokenList,
    // walletTransactionHistory,
    // inquiryHistory,
  } = useAppSelector((state) => state.user);

  const [loading, setLoading] = useState<boolean>(false);
  const [loadingAction, setLoadingAction] = useState<boolean>(false);

  const handleClickResponseDate = useCallback(
    (qaId: number) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/list-response-qa",
          qaId,
          userId: Number(id),
        })
      );
    },
    [dispatch, id]
  );

  const handleClickPopupPreviewImage = useCallback(
    (urlImage: string) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/preview-image-modal",
          propsState: urlImage,
        })
      );
    },
    [dispatch]
  );

  // const handleClickPopupRequest = useCallback(() => {
  //   dispatch(adminActions.resetAdminRequestStats());
  //   dispatch(modalSliceActions.addToQueue({ type: "popup/admin-request", userId: Number(id) }));
  // }, [dispatch, id]);

  // const handleClickPopupDistribute = useCallback(() => {
  //   dispatch(distributeNftActions.resetState());
  //   dispatch(modalSliceActions.addToQueue({ type: "popup/distribute-nft", userId: Number(id) }));
  // }, [dispatch, id]);

  const handleClickPopupMemberSanctions = useCallback(() => {
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/member-sanctions",
      })
    );
  }, [dispatch]);

  const handleClickPopupVipMembership = useCallback(() => {
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/vip-membership",
        propsState: {
          activeVip: memberDetail.activeVip?.id ? memberDetail.activeVip : undefined,
        },
        onActionHandler: () => {
          dispatch(getBasicInfoMemberDetail({ id: id as string }));
        },
      })
    );
  }, [dispatch, id, memberDetail.activeVip]);

  const handleClickPopupChangePassword = useCallback(() => {
    dispatch(
      modalSliceActions.addToFirstIndexOfQueue({
        type: "popup/change-password",
        propsState: {
          id,
          email: memberDetail.email,
        },
      })
    );
  }, [dispatch, id, memberDetail.email]);

  const handleClickView = useCallback(
    (tableName: keyof TTabelName) => {
      let newWindow: Window | null = null;
      if (tableName === "paymentHistory") {
        newWindow = window.open(
          `/transaction/payment-history?email=${encodeURIComponent(String(email))}`,
          "_blank"
        );
      } else {
        newWindow = window.open(
          `/user-management/member-list/member-details/${tableName}?email=${encodeURIComponent(
            String(email)
          )}&id=${id}`,
          "_blank"
        );
      }
      newWindow?.focus();
    },
    [email, id]
  );

  const handleClickLoginCount = useCallback(() => {
    dispatch(detailBasicInfoActions.resetFilterLoginHistory());
    dispatch(modalSliceActions.addToQueue({ type: "popup/login-history", userId: Number(id) }));
  }, [dispatch, id]);

  const handleClickWalletIntegrationTime = useCallback(() => {
    dispatch(detailBasicInfoActions.resetFilterWalletHistory());
    dispatch(modalSliceActions.addToQueue({ type: "popup/wallet-history", userId: Number(id) }));
  }, [dispatch, id]);

  const handleClickUserPartnerID = useCallback(() => {
    dispatch(detailBasicInfoActions.resetFilterUserPartnerHistory());
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/user-partner-history",
        propsState: { userId: Number(id) },
      })
    );
  }, [dispatch, id]);

  const handleClickPopupFamilySafe = useCallback(() => {
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/family-safe",
        propsState: {
          id,
          safeModeAvailable: memberDetail.safeModeAvailable,
        },
        onActionHandler: () => {
          dispatch(getBasicInfoMemberDetail({ id: id as string }));
        },
      })
    );
  }, [dispatch, id, memberDetail.safeModeAvailable]);

  const handleClickPopupAutoRenewalTest = useCallback(() => {
    dispatch(
      modalSliceActions.addToQueue({
        type: "popup/auto-renewal-test",
        propsState: {
          id: Number(id),
          isWhitelistedForTestingPlans: !!memberDetail.isWhitelistedForTestingPlans,
        },
        onActionHandler: () => {
          dispatch(getBasicInfoMemberDetail({ id: id as string }));
        },
      })
    );
  }, [dispatch, id, memberDetail.isWhitelistedForTestingPlans]);

  const onPaymentRefund = useCallback(
    async (idRefund: number, reason: string) => {
      setLoadingAction(true);
      try {
        const data = await transactionAPI.paymentRefund({ id: idRefund, reason });
        if (!id || !data) return;
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Refund successfully",
            type: "success",
          })
        );
      } catch (error: any) {
        setLoadingAction(false);
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Refund failed",
            description: error?.response?.data?.message,
            type: "danger",
          })
        );
      }
    },
    [dispatch, id]
  );

  useListenCancelRefundPayment((data: IResponsePayment) => {
    if (Number(data.userId) === Number(id) && id) {
      dispatch(getBasicInfoMemberDetail({ id }));
      setLoadingAction(false);
    }
  });

  const onCancelSubscription = useCallback(
    async (idCancel: number, reason: string) => {
      setLoadingAction(true);
      try {
        const data = await transactionAPI.cancelSubscriptions({ id: idCancel, reason });
        if (!id || !data) return;
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Cancel successfully",
            type: "success",
          })
        );
      } catch (error: any) {
        setLoadingAction(false);
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Cancel failed",
            description: error?.response?.data?.message,
            type: "danger",
          })
        );
      }
    },
    [id, dispatch]
  );

  const handleOpenConfirmCancelOrRefundSubscription = useCallback(
    (data: Payment) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm-reason",
          title: "Do you want to cancel your Subscription or request a refund?",
          onActionHandler: (reason: string) => {
            handleOpenConfirmCancelSubscription(data, reason);
          },
          onCancelHandler: (reason: string) => {
            handleOpenConfirmRefundSubscription(data, reason);
          },
          confirmText: "Cancel Subscription",
          cancelText: "Refund Subscription",
          customClassnameContent: "!text-[18px] text-center whitespace-pre-wrap",
          cssButtonConfirm:
            "bg-[#D9D9D9] text-[#000000] border-none hover:bg-[#DC413A] hover:text-[#ffffff] disabled:bg-[#D9D9D9] disabled:text-[#000000]",
          cssButtonCancel:
            "bg-[#D9D9D9] text-[#000000] border-none hover:bg-[#DC413A] hover:text-[#ffffff] disabled:bg-[#D9D9D9] disabled:text-[#000000]",
        })
      );
    },
    [dispatch]
  );

  const handleOpenConfirmCancelSubscription = useCallback(
    (data: Payment, reason: string) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Are you sure you want to cancel your subscription?",
          onActionHandler: () => onCancelSubscription(data.subscription.id, reason),
          confirmText: "Confirm",
          cancelText: "Cancel",
          customClassnameContent: "!text-[18px] text-center whitespace-pre-wrap",
        })
      );
    },
    [dispatch]
  );

  const handleOpenConfirmRefundSubscription = useCallback(
    (data: Payment, reason: string) => {
      dispatch(
        modalSliceActions.addToQueue({
          type: "popup/confirm",
          content: "Are you sure you want to request a refund?",
          onActionHandler: () => onPaymentRefund(data.id, reason),
          confirmText: "Confirm",
          cancelText: "Cancel",
          customClassnameContent: "!text-[18px] text-center whitespace-pre-wrap",
        })
      );
    },
    [dispatch]
  );

  useEffect(() => {
    if (!id) return;
    (async () => {
      setLoading(true);
      await Promise.all([dispatch(getBasicInfoMemberDetail({ id }))]).finally(() => {
        setLoading(false);
      });
    })();
  }, [dispatch, id, email]);

  useEffect(() => {
    return () => {
      dispatch(userActions.resetState());
    };
  }, [dispatch]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_1fr] h-full pb-7 px-9 mt-3">
      <AppLoading open={loadingAction} className="backdrop-brightness-50" />
      <div className="flex text-[28px] leading-10 font-bold text-[#171717]/90 h-[80px] items-center border-b">
        Admin {">"} User Management {">"} Member list {">"} Member Details
      </div>
      <div className="relative flex flex-col mt-10">
        <p className="font-bold text-[#171717]/90 w-full text-[18px] underline">User List</p>
        {loading ? (
          <div className="absolute top-0 left-0 bottom-0 right-0 flex items-center justify-center">
            <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
          </div>
        ) : (
          <div className="flex flex-col w-full gap-5 mt-3">
            <BasicInformation
              memberDetail={memberDetail}
              handleClickUserPartnerID={handleClickUserPartnerID}
              handleClickWalletIntegrationTime={handleClickWalletIntegrationTime}
              handleClickLoginCount={handleClickLoginCount}
            />
            <PurchaseInfo
              memberDetail={memberDetail}
              handleClickView={handleClickView}
              handleOpenConfirmCancelOrRefundSubscription={
                handleOpenConfirmCancelOrRefundSubscription
              }
            />
            <UsageHistory handleClickView={handleClickView} />
            <InquiryHistory
              id={id}
              handleClickView={handleClickView}
              handleClickPopupPreviewImage={handleClickPopupPreviewImage}
              handleClickResponseDate={handleClickResponseDate}
            />
            <MemberSanctions handleClickView={handleClickView} />
          </div>
        )}
        <div className="absolute right-1 top-1 flex flex-row gap-5">
          <Button
            className={classNames("p-3 btn btn-primary btn-md", {
              "btn-primary": !memberDetail.id || !memberDetail.isWhitelistedForTestingPlans,
              "btn-third": !!memberDetail.id && !!memberDetail.isWhitelistedForTestingPlans,
            })}
            onClick={handleClickPopupAutoRenewalTest}
            disabled={memberDetail && !!memberDetail.deletedAt}
          >
            Auto-Renewal Test({memberDetail.isWhitelistedForTestingPlans === true ? "On" : "Off"})
          </Button>
          <Button
            className={classNames("p-3 btn btn-primary btn-md", {
              "btn-primary": !memberDetail.activeVip?.id,
              "btn-third": !!memberDetail.activeVip?.id,
            })}
            onClick={handleClickPopupVipMembership}
            disabled={memberDetail && !!memberDetail.deletedAt}
          >
            VIP Membership
          </Button>
          <Button
            className={classNames("p-3 btn btn-primary btn-md", {
              "btn-primary": !memberDetail.id || !memberDetail.safeModeAvailable,
              "btn-third": !!memberDetail.id && !!memberDetail.safeModeAvailable,
            })}
            onClick={handleClickPopupFamilySafe}
            disabled={memberDetail && !!memberDetail.deletedAt}
          >
            Family safe available({memberDetail.safeModeAvailable === true ? "On" : "Off"})
          </Button>
          <Button
            className="p-3 btn btn-primary btn-md"
            onClick={handleClickPopupChangePassword}
            disabled={memberDetail && !!memberDetail.deletedAt}
          >
            Change Password
          </Button>
          <Button
            className="p-3 btn btn-primary btn-md"
            onClick={handleClickPopupMemberSanctions}
            disabled={memberDetail && !!memberDetail.deletedAt}
          >
            Member Sanctions
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MemberDetails;
