import { useCallback } from "react";
import { TFilePitch } from "./QuestionAndAnswerDetail";
import {
  adminQuestionAndAnswerActions,
  TOptionsDetails,
  TStatusQA,
} from "../questionAndAnswerSlice";
import useQuestionAndAnswer from "../useQuestionAndAnswer";
import { useAppDispatch } from "@/app/hooks/common";
import SelectBox from "@/app/components/bases/SelectBox";
import { statusOptions } from "../helper";
import moment from "moment";
import UploadInputV2 from "@/app/components/bases/UploadInputV2";
import SingleUploadImage from "@/app/components/bases/SingleUploadImage";
import { Button } from "@/app/components/bases/Button";
import { useRouter } from "next/router";

const ResponseDescription = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const {
    questionAndAnswerDetail,
    bodyDetail,
    addNewReponse,
    updateQuestionAndAnserDetail,
    fetchQuestionAndAnswerDetail,
  } = useQuestionAndAnswer();

  const handleReply = useCallback(
    async (index: number) => {
      const { id, response, status, files, defaultReplyFiles } = bodyDetail[index];
      const filesConvert = files?.map((file: TFilePitch) => {
        return file.url;
      });
      if (!id) {
        await addNewReponse({
          id: questionAndAnswerDetail.id,
          response,
          status,
          files: [...(defaultReplyFiles || []), ...(filesConvert || [])],
        });
      } else {
        await updateQuestionAndAnserDetail({
          id,
          response,
          status,
          files: [...(defaultReplyFiles || []), ...(filesConvert || [])],
        });
      }
      fetchQuestionAndAnswerDetail(questionAndAnswerDetail.id);
    },
    [bodyDetail, dispatch, fetchQuestionAndAnswerDetail, , questionAndAnswerDetail.id]
  );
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
      key: keyof TOptionsDetails
    ) => {
      dispatch(
        adminQuestionAndAnswerActions.handleChangeOptionsDetail({
          index,
          [key]: value,
        })
      );
    },
    [dispatch]
  );

  const onUpload = useCallback(
    (listPath: TFilePitch[], index: number, currentFiles: TFilePitch[], _item: TOptionsDetails) => {
      handleChangeOptions(index, false, "isLoading");
      handleChangeOptions(index, [...listPath], "files");
    },
    [handleChangeOptions]
  );

  const onDelete = (fileDelete: TFilePitch, index: number) => {
    const listFile = bodyDetail[index].files;

    const newArr = (listFile || []).filter((ele) => ele.url !== fileDelete.url);
    handleChangeOptions(index, newArr, "files");
  };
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

  console.log(bodyDetail, "bodyDetail");

  return (
    <>
      <div className="w-full mt-3 flex items-center justify-end">
        <Button className="btn btn-secondary btn-md" onClick={handleClickPlusReply}>
          + Reply
        </Button>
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
                    {item?.responseCompletedTime &&
                      moment(String(item?.responseCompletedTime)).format("YYYY-MM-DD HH:mm:ss")}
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
                      setFiles={(listFiles: TFilePitch[]) => {
                        console.log(listFiles);

                        handleChangeOptions(index, listFiles, "files");
                      }}
                      files={item.files || []}
                      defaultFiles={item.defaultReplyFiles || []}
                      isLoading={item.isLoading}
                    />
                    <SingleUploadImage
                      defaultListFile={item.defaultReplyFiles || []}
                      isLoading={item.isLoading}
                      listFile={item.files || []}
                      onUpload={(listFiles) => {
                        const newArr = [...(item.files || [])].map((fw) => {
                          const file = listFiles.find((file) => file.file === fw.file);
                          return file
                            ? {
                                ...fw,
                                url: file.url,
                                name: file.name,
                                file: file.file,
                              }
                            : { ...fw };
                        });

                        console.log(newArr);

                        onUpload(newArr, index, item.files || [], item);
                      }}
                      updateLoading={(data) => handleChangeOptions(index, data, "isLoading")}
                      onDelete={(dt) => onDelete(dt, index)}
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
                    // dispatch(adminQuestionAndAnswerActions.setCurrentPage(Number(page || 1)));
                    // dispatch(adminQuestionAndAnswerActions.setCurrentSize(Number(size || 20)));
                    // handleChangeFilters(Number(page || 1), "page");
                    // handleChangeFilters(Number(size || 20), "limit");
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
    </>
  );
};

export default ResponseDescription;
