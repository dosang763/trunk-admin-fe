import { getNameByCodeLanguage } from "@/app/constants/constant";
import { listLoginSNS } from "@/app/constants/social";
import { IResponseQA } from "@/app/features/qaCustomerService/qaCustomerServiceAPI";
import { useAppSelector } from "@/app/hooks/common";
import {
  CardType,
  CardTypeDisplayName,
  PaymentMethod,
  PaymentMethodDisplayName,
  PayPalPayMethodDisplayName,
} from "@/app/utils/enum";
import moment from "moment";
import AppTextWithTooltip from "../../bases/AppTextWithTooltip";

interface BasicInformationProps {
  memberDetail: IResponseQA;
  handleClickUserPartnerID?: () => void;
  handleClickWalletIntegrationTime?: () => void;
  handleClickLoginCount?: () => void;
}

const BasicInformation = ({
  memberDetail,
  handleClickUserPartnerID,
  handleClickLoginCount,
}: BasicInformationProps) => {
  const { languagesSupport } = useAppSelector((state) => state.menuManagement);

  const loginMethodIcons = memberDetail.loginMethods?.map((method, index) => {
    const socialInfo = listLoginSNS.find((ele) => ele.type === method);
    if (!socialInfo) return null;

    return (
      <div
        key={`${method}-${index}`}
        className={socialInfo.class.replace("{classNames}", "flex-shrink-0")}
      >
        {socialInfo.icon}
      </div>
    );
  });

  console.log(memberDetail);

  return (
    <div className="flex flex-col w-full">
      <p className="font-bold text-[#171717]/90 w-full text-[17px]">Basic Information</p>
      <div className=" grid-rows-[60px_60px_60px_60px] w-full border text-[#171717] mt-1.5">
        <div className="grid grid-cols-8">
          <div className="border-r self-center text-center text-[#171717]/50 font-semibold h-full flex items-center justify-center leading-normal p-4">
            User Number / ID
          </div>
          <div className="flex flex-col items-center justify-center">
            <>{memberDetail?.id} /</>
            <div className="w-full flex items-center justify-center gap-[5px] px-3">
              {loginMethodIcons && loginMethodIcons.length > 0 && (
                <div className="flex items-center gap-[5px]">{loginMethodIcons}</div>
              )}
              <AppTextWithTooltip text={memberDetail?.email as string}>
                <span className="text-sky-600 underline">{memberDetail?.email as string}</span>
              </AppTextWithTooltip>
            </div>
          </div>
          <div className="border-x self-center text-center text-[#171717]/50 font-semibold h-full flex items-center justify-center leading-normal p-4">
            RelationUuID
          </div>
          <div className="self-center text-center">{memberDetail?.sessions[0]?.uuid || "-"}</div>
          <div className="border-x self-center text-center text-[#171717]/50 font-semibold h-full flex items-center justify-center leading-normal p-4">
            Language
          </div>
          <div className="self-center text-center cursor-pointer">
            {getNameByCodeLanguage(languagesSupport, memberDetail?.language.toString())}
          </div>
          <div className="border-x self-center text-center text-[#171717]/50 font-semibold h-full flex items-center justify-center leading-normal p-4">
            REF
          </div>
          <div
            className="self-center text-center cursor-pointer"
            onClick={handleClickUserPartnerID}
          >
            {memberDetail?.ref || "-"}
          </div>
        </div>
        <div className="grid grid-cols-8 border-t">
          <div className="border-r self-center text-center text-[#171717]/50 font-semibold h-full flex items-center justify-center">
            User Sign-up Date
          </div>
          <div className="self-center text-center">
            {moment(String(memberDetail?.createdAt)).format("YYYY-MM-DD HH:mm:ss") || "-"}
          </div>
          <div className="border-x self-center text-center text-[#171717]/50 font-semibold h-full flex items-center justify-center leading-normal p-4">
            IP used for sign-up
          </div>
          <div className="self-center text-center">{memberDetail?.signUpIp || "-"}</div>
          <div className="border-x self-center text-center text-[#171717]/50 font-semibold h-full flex items-center justify-center leading-normal p-4">
            Purchases
          </div>
          <div className="self-center text-center cursor-pointer">
            {memberDetail?.totalPaymentPurchase || "-"}
          </div>
          <div className="border-x self-center text-center text-[#171717]/50 font-semibold h-full flex items-center justify-center leading-normal p-4">
            Recent Payment Type
          </div>
          <div
            className="self-center text-center"
            // onClick={handleClickWalletIntegrationTime}
          >
            {memberDetail?.recentPayment?.payMethod
              ? PayPalPayMethodDisplayName[memberDetail?.recentPayment?.payMethod]
              : "-"}{" "}
            {memberDetail?.recentPayment?.method === PaymentMethod.PAYPAL
              ? `(${PaymentMethodDisplayName[memberDetail?.recentPayment?.method]})`
              : memberDetail?.recentPayment?.method === PaymentMethod.PAYVERSE
              ? `(${
                  CardTypeDisplayName[
                    memberDetail?.recentPayment?.subscription?.cardType || CardType.VISA
                  ]
                })`
              : ""}
          </div>
        </div>
        <div className="grid grid-cols-8 border-t">
          <div className="border-r self-center text-center text-[#171717]/50 font-semibold">
            Recent Log-in
          </div>
          <div className="self-center text-center">
            {memberDetail?.sessions[0]?.lastUpdateTimestamp
              ? moment(Number(memberDetail?.sessions[0]?.lastUpdateTimestamp)).format(
                  "YYYY-MM-DD HH:mm:ss"
                )
              : "-"}
          </div>
          <div className="border-x self-center text-center text-[#171717]/50 font-semibold h-full flex items-center justify-center leading-normal p-4">
            Recent Log-in IP
          </div>
          <div className="self-center text-center">
            {memberDetail?.sessions[0]?.ipAddress || "-"}
          </div>
          <div className="border-x self-center text-center text-[#171717]/50 font-semibold h-full flex items-center justify-center leading-normal p-4">
            # of Log-in
          </div>
          <div className="self-center text-center cursor-pointer" onClick={handleClickLoginCount}>
            {memberDetail?.sessionCount || "-"}
          </div>
          <div className="border-x self-center text-center text-[#171717]/50 font-semibold h-full flex items-center justify-center leading-normal p-4">
            Delete Account Date
          </div>
          <div className="self-center text-center">
            {memberDetail?.deletedAt
              ? moment(String(memberDetail?.deletedAt)).format("YYYY-MM-DD HH:mm:ss")
              : "-"}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BasicInformation;
