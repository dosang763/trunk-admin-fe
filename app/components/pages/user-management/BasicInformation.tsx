import { getNameByCodeLanguage } from "@/app/constants/constant";
import { IResponseQA } from "@/app/features/qaCustomerService/qaCustomerServiceAPI";
import { useAppSelector } from "@/app/hooks/common";
import moment from "moment";
import AppTextWithTooltip from "../../bases/AppTextWithTooltip";
import { PaymentMethodDisplayName, PayPalPayMethodDisplayName } from "@/app/utils/enum";
import { listLoginSNS } from "@/app/constants/social";
import classNames from "classnames";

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

  return (
    <div className="flex flex-col w-full">
      <p className="font-bold text-[#171717]/90 w-full text-[17px]">Basic Information</p>
      <div className=" grid-rows-[60px_60px_60px_60px] w-full border text-[#171717] mt-1.5">
        <div className="grid grid-cols-8">
          <div className="border-r self-center text-center text-[#171717]/50 font-semibold">
            User Number / ID
          </div>
          <div className="flex flex-col items-center justify-center">
            <>{memberDetail?.id} /</>
            <div className="w-full flex items-center justify-center gap-[5px] px-3">
              <div
                className={classNames(
                  listLoginSNS.find((ele) => ele.type === memberDetail.signUpMethod)?.class +
                    " w-[27px] h-[27px] flex justify-center items-center flex-shrink-0"
                )}
              >
                {listLoginSNS.find((ele) => ele.type === memberDetail.signUpMethod)?.icon}
              </div>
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
              : "-"}
            (
            {memberDetail?.recentPayment?.method &&
              PaymentMethodDisplayName[memberDetail?.recentPayment?.method]}
            )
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
