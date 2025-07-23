import { useCallback } from "react";
import useQuestionAndAnswer from "../useQuestionAndAnswer";
import { adminQuestionAndAnswerActions, TOptionsDetails } from "../questionAndAnswerSlice";
import { useAppDispatch } from "@/app/hooks/common";
import saveAs from "file-saver";
import moment from "moment";
import { Button } from "@/app/components/bases/Button";
import { useRouter } from "next/router";
import { convertToHTML } from "@/app/utils/format";
import Image from "next/image";

const InquiryDescription = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { questionAndAnswerDetail, bodyDetail, bUpdating } = useQuestionAndAnswer();

  const handleClickPlusReply = useCallback(async () => {
    const params: TOptionsDetails = {
      id: null,
      response: "",
      status: "pending",
      files: [],
      isLoading: false,
    };
    if (bodyDetail[bodyDetail.length - 1].id)
      dispatch(adminQuestionAndAnswerActions.addNewFormReply(params));
    setTimeout(() => {
      window.scrollTo({
        top: document.body.scrollHeight,
        behavior: "smooth",
      });
    }, 0);
  }, [dispatch, bodyDetail]);
  const handleDownload = useCallback(async (image: string) => {
    const arrSplitUrl = image.split("/");
    saveAs(image, arrSplitUrl[arrSplitUrl.length - 1]);
  }, []);

  return (
    <div>
      <div className="flex flex-row items-center justify-between mb-4">
        <h3 className="font-bold text-[#171717]/90 w-full text-[18px] underline">
          Inquiry Details
        </h3>
      </div>
      <div className="relative">
        <div className="mb-2 font-bold text-[#171717]/90 w-full text-[17px] pl-[15px] gap-16">
          Inquiry Description
        </div>
        <div className="flex">
          <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
            Submission Date
          </div>
          <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[35%]">
            {(questionAndAnswerDetail.createdAt &&
              moment(String(questionAndAnswerDetail.createdAt)).format("YYYY-MM-DD HH:mm:ss")) ||
              "-"}
          </div>
          <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
            Response Check Time
          </div>
          <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[35%]">
            {questionAndAnswerDetail.responseCheckTime
              ? moment(String(questionAndAnswerDetail.responseCheckTime)).format(
                  "YYYY-MM-DD HH:mm:ss"
                )
              : "-"}
          </div>
        </div>
        <div className="flex">
          <div className="px-3 py-5 flex justify-center items-center border border-solid border-[#1717171a] text-center w-[15%]">
            User
          </div>
          <div className="px-3 py-5 border border-solid border-[#1717171a] text-center flex-1 flex gap-3 items-center justify-center">
            {questionAndAnswerDetail.user?.email ||
              questionAndAnswerDetail.user?.social?.socialId ||
              "-"}
            {(questionAndAnswerDetail.user?.email ||
              questionAndAnswerDetail.user?.social?.socialId) && (
              <Button
                onClick={() =>
                  router.push(
                    `/user-management/member-list/member-details?email=${questionAndAnswerDetail?.user.email}&id=${questionAndAnswerDetail?.userId}`
                  )
                }
                className="btn-primary font-input px-3 py-[10px] rounded-lg"
              >
                View
              </Button>
            )}
          </div>
        </div>
        <div className="flex">
          <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
            Title
          </div>
          <div className="px-3 py-5 border border-solid border-[#1717171a] text-center flex-1">
            {questionAndAnswerDetail.title}
          </div>
        </div>
        <div className="flex">
          <div className="px-3 py-5 flex justify-center items-center border border-solid border-[#1717171a] text-center w-[15%]">
            Description
          </div>
          <div className="px-3 py-5 border border-solid border-[#1717171a] flex-1 whitespace-pre-wrap">
            <div
              className="w-fit mx-auto"
              dangerouslySetInnerHTML={convertToHTML(questionAndAnswerDetail.description)}
            ></div>
          </div>
        </div>
        <div className="flex">
          <div className="px-3 py-5 flex justify-center items-center border border-solid border-[#1717171a] text-center w-[15%]">
            Image
          </div>
          <div className="px-3 py-5 border border-solid border-[#1717171a] text-center flex-1 flex flex-wrap justify-center gap-[10px]">
            {questionAndAnswerDetail.files &&
              questionAndAnswerDetail.files.length > 0 &&
              questionAndAnswerDetail.files.map((imageUrl: string) => (
                <Image
                  key={imageUrl}
                  width={150}
                  height={150}
                  alt="preview"
                  onClick={() => handleDownload(imageUrl)}
                  src={imageUrl}
                  className="cursor-pointer"
                />
              ))}
          </div>
        </div>
        <div className="w-full mt-2 flex items-center justify-end">
          <Button className="btn btn-secondary btn-md" onClick={handleClickPlusReply}>
            + Reply
          </Button>
        </div>
      </div>
    </div>
  );
};

export default InquiryDescription;
