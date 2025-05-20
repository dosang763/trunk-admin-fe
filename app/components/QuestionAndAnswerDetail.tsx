import { saveAs } from "file-saver";
import moment from "moment";
import Image from "next/image";
import { useRouter } from "next/router";
import { useCallback, useEffect } from "react";
import {
  TOptionsDetails,
  TQuestionAndAnswerFilters,
  TStatusQA,
  adminQuestionAndAnswerActions,
  adminQuestionAndAnswerAsyncActions,
} from "../features/customerService/questionAndAnswerSlice";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { useAppDispatch, useAppSelector } from "../hooks/common";
import { useProfileUser } from "../hooks/useProfileUser";
import { convertToHTML } from "../utils/format";
import { Button } from "./bases/Button";
import SelectBox from "./bases/SelectBox";
import SingleUploadImage from "./bases/SingleUploadImage";
import UploadInputV2 from "./bases/UploadInputV2";

export type TFilePitch = {
  file: File;
  url: string;
};

const QuestionAndAnswerDetail = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { id, page, size } = router.query;
  const { questionAndAnswerDetail, bodyDetail, bUpdating } = useAppSelector(
    (state) => state.adminQuestionAndAnswer,
  );
  const user = useProfileUser();
  // const [filePitch, setFilePitch] = useState<TFilePitch[]>([]);
  // const [isLoading, setIsLoading] = useState<boolean>(false);

  const statusOptions = [
    {
      label: "Unanswered",
      value: "unanswered",
    },
    {
      label: "Pending",
      value: "pending",
    },
    {
      label: "Processing",
      value: "processing",
    },
    {
      label: "Complete",
      value: "complete",
    },
    {
      label: "Complete (Add)",
      value: "complete_add",
    },
    {
      label: "Automated Reply",
      value: "automated_reply",
    },
  ];

  const handleGetData = useCallback(() => {
    if (id) {
      const params = {
        id: +id,
      };
      dispatch(adminQuestionAndAnswerAsyncActions.fetchQuestionAndAnswerDetail(params));
    }
  }, [id, dispatch]);

  const handleReply = useCallback(
    async (index: number) => {
      const { id, response, status, files, defaultReplyFiles } = bodyDetail[index];
      const filesConvert = files?.map((file: TFilePitch) => {
        return `${process.env.NEXT_PUBLIC_IMAGE_SERVER?.replace("/common", "")}/${file.url}`;
      });
      if (!id) {
        await dispatch(
          adminQuestionAndAnswerAsyncActions.addNewReponse({
            id: questionAndAnswerDetail.id,
            response,
            status,
            files: [...(defaultReplyFiles || []), ...(filesConvert || [])],
          }),
        );
        await dispatch(
          adminQuestionAndAnswerAsyncActions.fetchQuestionAndAnswerDetail({
            id: questionAndAnswerDetail.id,
          }),
        );
        return;
      }
      await dispatch(
        adminQuestionAndAnswerAsyncActions.updateQuestionAndAnserDetail({
          id,
          response,
          status,
          files: [...(defaultReplyFiles || []), ...(filesConvert || [])],
        }),
      );
      await dispatch(
        adminQuestionAndAnswerAsyncActions.fetchQuestionAndAnswerDetail({
          id: questionAndAnswerDetail.id,
        }),
      );
    },
    [bodyDetail, dispatch, questionAndAnswerDetail.id],
  );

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

  const handleChangeOptions = useCallback(
    (
      index: number,
      value:
        | string
        | number
        | TStatusQA
        | TFilePitch[]
        | boolean
        | string[]
        | (string | TFilePitch)[],
      key: keyof TOptionsDetails,
    ) => {
      dispatch(
        adminQuestionAndAnswerActions.handleChangeOptionsDetail({
          index,
          [key]: value,
        }),
      );
    },
    [dispatch],
  );

  const handleDownload = useCallback(async (image: string) => {
    const arrSplitUrl = image.split("/");
    saveAs(image, arrSplitUrl[arrSplitUrl.length - 1]);
  }, []);

  const handleChangeFilters = useCallback(
    (value: string | number, key: keyof TQuestionAndAnswerFilters) => {
      dispatch(
        adminQuestionAndAnswerActions.handleChangeFilter({
          [key]: value,
        }),
      );
    },
    [dispatch],
  );
  const onUpload = useCallback(
    (listPath: string[], index: number, currentFiles: TFilePitch[], item: TOptionsDetails) => {
      handleChangeOptions(index, false, "isLoading");
      const arr = currentFiles.map((files, index) => {
        return typeof files !== "string" ? { ...files, url: listPath[index] } : files;
      });
      handleChangeOptions(index, [...arr], "files");
    },
    [handleChangeOptions],
  );

  const onDelete = (
    url: string,
    index: number,
    currentFiles: TFilePitch[],
    indexImg: number,
    item: TOptionsDetails,
  ) => {
    const arr =
      indexImg !== -1 && !url
        ? (item.defaultReplyFiles || []).filter((_, index) => index !== indexImg)
        : currentFiles.filter((file) => file.url !== url);
    handleChangeOptions(index, [...arr], indexImg !== -1 && !url ? "defaultReplyFiles" : "files");
  };

  useEffect(() => {
    handleGetData();
  }, [id]);

  useEffect(() => {
    if (bUpdating === "fulfilled") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Reply successfully",
          type: "success",
        }),
      );
      router.push("/customer-service/question-answer");
    } else if (bUpdating === "rejected") {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Reply unsuccessfully",
          description: "Invalid config",
          type: "danger",
        }),
      );
    }
    dispatch(adminQuestionAndAnswerActions.resetUpdating());
  }, [bUpdating, dispatch]);

  useEffect(() => {
    return () => {
      dispatch(adminQuestionAndAnswerActions.resetQuestionAnswerDetail());
    };
  }, [dispatch]);

  return (
    <div className="h-full pb-7">
      <div className="h-full pb-7 px-9 mt-3">
        <div className="flex flex-row items-center justify-between mb-4">
          <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center border-b pb-3 w-full">
            Admin {">"} Customer Service {">"} 1:1 Q&A {">"} Detail
          </div>
        </div>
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
                    "YYYY-MM-DD HH:mm:ss",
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
                      `/user-management/member-list/member-details?email=${questionAndAnswerDetail?.user.email}&id=${questionAndAnswerDetail?.userId}`,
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
        {bodyDetail.length &&
          bodyDetail.map((item, index) => {
            return (
              <div className="flex flex-col gap-6" key={`responseQA ${index}`}>
                <div className="mt-3">
                  <div className="mb-2 font-bold text-[#171717]/90 w-full text-[17px] pl-[15px] gap-16">
                    Response Description
                  </div>
                  <div className="flex">
                    <div className="flex justify-center items-center px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
                      Status of Response
                    </div>
                    <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[35%]">
                      <SelectBox
                        options={statusOptions}
                        defaultValue={item.status}
                        customClassName="w-full"
                        onChange={(e) => handleChangeOptions(index, e, "status")}
                      />
                    </div>
                    <div className="flex justify-center items-center px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
                      Name of Admin
                    </div>
                    <div className="flex justify-center items-center px-3 py-5 border border-solid border-[#1717171a] text-center w-[35%]">
                      {item.admin?.username || "-"}
                    </div>
                  </div>
                  <div className="flex">
                    <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
                      Response Submission Date
                    </div>
                    <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[35%]">
                      {item?.updatedAt
                        ? moment(String(item?.updatedAt)).format("YYYY-MM-DD HH:mm:ss")
                        : "-"}
                    </div>
                    <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
                      Response Completed Date
                    </div>
                    <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[35%]">
                      {item.responseCompletedTime
                        ? moment(String(item.responseCompletedTime)).format("YYYY-MM-DD HH:mm:ss")
                        : "-"}
                    </div>
                  </div>
                  <div className="flex">
                    <div className="flex justify-center items-center px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
                      Description
                    </div>
                    <div className="px-3 py-5 border border-solid border-[#1717171a] text-center flex-1">
                      <textarea
                        onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                          handleChangeOptions(index, e.target.value, "response")
                        }
                        rows={5}
                        defaultValue={item.response}
                        className="px-3 py-5 border border-solid border-[#1717171a] w-full"
                      />
                    </div>
                  </div>
                  <div className="flex">
                    <div className="px-3 py-5 border border-solid border-[#1717171a] text-center w-[15%]">
                      Attachments (optional) {item.isLoading}
                    </div>
                    <div className="px-3 py-5 border border-solid border-[#1717171a] text-center flex-1 h-full min-h-[102px]">
                      <UploadInputV2
                        setFiles={(listFiles: TFilePitch[]) =>
                          handleChangeOptions(index, listFiles, "files")
                        }
                        files={item.files || []}
                        defaultFiles={item.defaultReplyFiles || []}
                        isLoading={item.isLoading}
                      />
                      <SingleUploadImage
                        defaultListFile={item.defaultReplyFiles || []}
                        isLoading={item.isLoading}
                        listFile={item.files || []}
                        onUpload={(listFiles) => onUpload(listFiles, index, item.files || [], item)}
                        updateLoading={(data) => handleChangeOptions(index, data, "isLoading")}
                        onDelete={(url, indexImg: number) =>
                          onDelete(url, index, item.files || [], indexImg, item)
                        }
                      />

                      {/* <div className="flex flex-wrap items-center flex-col lg:flex-row gap-[5px] pt-[8px]">
                                {filePitch.map((file: TFilePitch, index) => {
                                    return (
                                        <SingleUploadImage
                                            key={index}
                                            file={file.file}
                                            url={file.url}
                                            onUpload={onUpload}
                                            onDelete={onDelete}
                                            updateLoading={(value) => setIsLoading(value)}
                                        />
                                    );
                                })}
                            </div> */}
                    </div>
                  </div>
                </div>
                <div className="flex gap-3 mt-3 justify-center">
                  <Button
                    disabled={!(item.response && item.response.trim().length > 0) || item.isLoading}
                    onClick={() => handleReply(index)}
                    className="btn btn-secondary btn-md"
                  >
                    Reply
                  </Button>
                  <Button
                    onClick={() => {
                      dispatch(adminQuestionAndAnswerActions.setCurrentPage(Number(page || 1)));
                      dispatch(adminQuestionAndAnswerActions.setCurrentSize(Number(size || 20)));
                      handleChangeFilters(Number(page || 1), "page");
                      handleChangeFilters(Number(size || 20), "take");
                      router.push("/customer-service/question-answer");
                    }}
                    className="btn-primary font-input px-3 py-[10px] rounded-lg"
                  >
                    List
                  </Button>
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
};

export default QuestionAndAnswerDetail;
