import { useAppDispatch, useAppSelector } from "../hooks/common";
import { convertToHTML } from "../utils/format";
import { useCallback, useEffect } from "react";
import { useRouter } from "next/router";
import { Button } from "./bases/Button";
import LoadingIcon from "./icons/LoadingIcon";
import { privacyPolicyAsyncActions } from "../features/customerService/privacyPolicySlice";
import moment from "moment";

const PrivacyPolicyDetails = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { registrationData } = useAppSelector((state) => state.privacyPolicy);
  const { privacyPolicyId } = router.query;

  const handleClickEdit = useCallback(() => {
    router.push(`/customer-service/privacy-policy/registration?privacyPolicyId=${privacyPolicyId}`);
  }, [router, privacyPolicyId]);

  const handleClickList = useCallback(() => {
    router.push("/customer-service/privacy-policy");
  }, [router]);

  useEffect(() => {
    (async () => {
      if (privacyPolicyId && privacyPolicyId !== "undefined" && registrationData.id === -1) {
        const params = { id: +privacyPolicyId };
        await dispatch(privacyPolicyAsyncActions.fetchPrivacyPolicyById(params));
      }
    })();
  }, [privacyPolicyId, registrationData, dispatch]);

  return (
    <div className="grid grid-cols-none grid-rows-[80px_100px_1fr] h-full pb-7 px-9 mt-3">
      <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center ">
        Admin {">"} Custemer Service {">"} Privacy policy {">"} Detail
      </div>
      {registrationData.id === -1 ? (
        <>
          <div></div>
          <div className="absolute top-0 left-0 bottom-0 right-0 flex items-center justify-center">
            <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
          </div>
        </>
      ) : (
        <>
          <div className="relative flex flex-col border-t gap-5 pl-6 pt-3">
            <p className="font-bold text-[#171717]/90 w-full text-[18px] underline">Announcement</p>
            <div className="relative gap-6 flex flex-row pl-6">
              <div className="active-route" />
              <p className="font-medium text-[#171717]/90 w-full text-[14px]">View Details</p>
            </div>
          </div>
          <div className="col-span-1 border-t">
            <div className="flex">
              <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
                Name
              </div>
              <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[35%]">
                {registrationData.name}
              </div>
              <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
                Registered Date
              </div>
              <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[35%]">
                {(registrationData.createdAt &&
                  moment(String(registrationData.createdAt)).format("YYYY-MM-DD HH:mm:ss")) ||
                  "-"}
              </div>
            </div>
            <div className="flex">
              <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
                Status
              </div>
              <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[35%]">
                {registrationData.status}
              </div>
              <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
                Unique Identifier Name
              </div>
              <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[35%]">
                {registrationData.uniqueIdentifierName}
              </div>
            </div>
            <div className="flex">
              <div className="px-3 py-5 flex justify-center items-center border border-solid border-[#1717171a] text-center w-[15%]">
                Title
              </div>
              <div className="px-3 py-5 border border-solid border-[#1717171a] text-center flex-1 flex gap-3 items-center justify-center">
                {registrationData.title}
              </div>
            </div>
            <div className="border border-solid border-[#1717171a] text-center flex-1">
              <div
                className="ck-content min-h-[50vh] text-left p-3"
                dangerouslySetInnerHTML={convertToHTML(registrationData.content)}
              />
            </div>
            <div className="flex gap-3 mt-3 justify-center">
              <Button onClick={handleClickEdit} className="btn btn-secondary btn-md">
                Edit
              </Button>
              <Button
                onClick={handleClickList}
                className="btn-primary font-input px-3 py-[10px] rounded-lg"
              >
                List
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default PrivacyPolicyDetails;
