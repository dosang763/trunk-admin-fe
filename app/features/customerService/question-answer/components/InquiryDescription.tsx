import useQuestionAndAnswer from "../useQuestionAndAnswer";
import moment from "moment";
import { Button } from "@/app/components/bases/Button";
import { useRouter } from "next/router";
import { convertToHTML } from "@/app/utils/format";
import Image from "next/image";
import { saveAs } from "file-saver";
import { useCallback } from "react";

const InquiryDescription = () => {
  const router = useRouter();
  const { questionAndAnswerDetail } = useQuestionAndAnswer();

  const handleDownload = useCallback(async (imageUrl: string) => {
    try {
      // Try multiple download methods for better compatibility
      const arrSplitUrl = imageUrl.split("/");
      const fileName = arrSplitUrl[arrSplitUrl.length - 1] || "attachment";

      // Method 1: Try fetch + saveAs first
      try {
        const response = await fetch(imageUrl, {
          mode: "cors",
          credentials: "omit",
        });

        if (response.ok) {
          const blob = await response.blob();
          saveAs(blob, fileName);
          return;
        }
      } catch {
        // Fallback to direct link method
      }

      // Method 2: Direct link download (fallback)
      const link = document.createElement("a");
      link.href = imageUrl;
      link.download = fileName;
      link.target = "_blank";
      link.rel = "noopener noreferrer";

      // Add to DOM temporarily
      document.body.appendChild(link);
      link.click();

      // Clean up
      setTimeout(() => {
        document.body.removeChild(link);
      }, 100);
    } catch {
      // Final fallback: open in new tab
      window.open(imageUrl, "_blank", "noopener,noreferrer");
    }
  }, []);

  const isImageFile = useCallback((url: string) => {
    const imageExtensions = [".jpg", ".jpeg", ".png", ".gif", ".bmp", ".webp", ".svg"];
    return imageExtensions.some((ext) => url.toLowerCase().includes(ext));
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
            {questionAndAnswerDetail.user?.email || questionAndAnswerDetail.user?.socialId || "-"}
            {(questionAndAnswerDetail.user?.email || questionAndAnswerDetail.user?.socialId) && (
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
            {questionAndAnswerDetail.subject}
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
              questionAndAnswerDetail.files.map((fileUrl: string, _index: number) => {
                const isImage = isImageFile(fileUrl);
                return (
                  <div key={fileUrl} className="relative group">
                    {isImage ? (
                      <div className="relative">
                        <Image
                          width={150}
                          height={150}
                          alt="preview"
                          src={fileUrl}
                          className="cursor-pointer border border-gray-200 rounded-lg hover:border-blue-400 transition-colors"
                          onClick={() => handleDownload(fileUrl)}
                          title="Click to download"
                        />
                      </div>
                    ) : (
                      <div
                        className="w-[150px] h-[150px] border border-gray-200 rounded-lg flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
                        onClick={() => handleDownload(fileUrl)}
                        title="Click to download"
                      >
                        <div className="text-gray-500 text-sm mb-2">📄</div>
                        <div className="text-xs text-gray-600 text-center px-2 break-all">
                          {fileUrl.split("/").pop()?.substring(0, 20)}...
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            {(!questionAndAnswerDetail.files || questionAndAnswerDetail.files.length === 0) && (
              <div className="text-gray-500 italic">No attachments</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default InquiryDescription;
