import moment from "moment";
import Image from "next/image";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { TestingService } from "../API/Testing";
import {
  EAiWebtoonCharacterTestedType,
  EAiWebtoonCharacterType,
  IResTested,
} from "../API/Testing.type";
import { MAX_LIMIT } from "../constants/constant";
import { modalSliceActions } from "../features/modal/modal";
import { useAppDispatch } from "../hooks/common";
import ConfigurationSection from "./commons/ConfigurationSection";
import PageHeaderWithoutState from "./commons/PageHeaderWithoutState";
import FolderIcon from "./icons/FolderIcon";
import LoadingIcon from "./icons/LoadingIcon";
import ResizeIcon from "./icons/ResizeIcon";

const Tested = ({ type }: { type: EAiWebtoonCharacterType }) => {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [loading, setLoading] = useState(false);
  const [listTested, setListTested] = useState<IResTested[]>([]);

  const getListTested = useCallback(async () => {
    const res = await TestingService.characterTested({
      page: 1,
      limit: MAX_LIMIT,
      type,
    });
    setListTested(res.data.data);
  }, [type]);

  useEffect(() => {
    getListTested();
  }, [getListTested]);

  const handleTabChange = (tab: string) => {
    if (type === EAiWebtoonCharacterType.SDXL) {
      router.push(`/ai-management/training-sdxl/${tab}`);
    } else {
      router.push(`/ai-management/training-flux/${tab}`);
    }
  };

  const handleTabChangeTest = (tab: string) => {
    if (type === EAiWebtoonCharacterType.SDXL) {
      router.push(`/ai-management/training-sdxl/testing/${tab}`);
    } else {
      router.push(`/ai-management/training-flux/testing/${tab}`);
    }
  };

  return (
    <>
      <PageHeaderWithoutState
        tab={"testing"}
        onSetTab={handleTabChange}
        tabOptions={[
          { label: "Training", value: "" },
          { label: "Training Statistics", value: "statistics" },
          { label: "Testing", value: "testing" },
        ]}
        additionalClass="mt-0"
        pageTitle={
          <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
            Admin {">"} AI Webtoon {">"} Testing
          </div>
        }
      />

      <PageHeaderWithoutState
        tab={"tested"}
        onSetTab={handleTabChangeTest}
        tabOptions={[
          { label: "Tested", value: "tested" },
          { label: "New", value: "" },
        ]}
        additionalClass="mt-0"
        pageTitle=""
      />
      <div className="h-full pb-7 px-9">
        <div className="h-[calc(100vh-220px)] overflow-auto">
          {loading ? (
            <div className="absolute top-0 left-0 bottom-0 right-0 flex items-center justify-center">
              <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
            </div>
          ) : listTested.length > 0 ? (
            listTested.map((item, index) => (
              <ConfigurationSection
                key={item.id}
                title={`${index + 1}) ${moment(item.createdAt).format("DD/MM/YYYY h:mm A")} - ${
                  item.administrator.username
                } (Total ${item.images.length} images)`}
                isLoading={loading}
                isButtonUpdate={false}
                contentProps={{
                  className: "bg-[#f2f2f2]",
                }}
              >
                <div className="flex rounded-lg max-w-[1440px] m-auto p-2">
                  <div className="w-full">
                    <label className="block text-[16px] font-bold mt-[11px]">
                      Character:{" "}
                      <span className="font-normal">
                        {item.type === EAiWebtoonCharacterTestedType.TWO
                          ? `${item.aiWebtoonCharacter1.name}, ${item.aiWebtoonCharacter2?.name}`
                          : item.aiWebtoonCharacter1.name}
                      </span>
                    </label>

                    {item.type === EAiWebtoonCharacterTestedType.ONE ? (
                      <>
                        <label className="block text-[16px] font-bold mt-[11px] mb-[10px]">
                          Prompt:
                        </label>
                        <div className="p-3 border rounded-md w-full mb-4  border-[#D9D9D9] whitespace-pre-wrap">
                          {item.prompt}
                        </div>
                      </>
                    ) : (
                      <>
                        {type === EAiWebtoonCharacterType.SDXL && (
                          <>
                            <label className="block text-[16px] font-bold mt-[11px] mb-[10px]">
                              Prompt:
                            </label>
                            <label className="block text-[16px] font-bold mt-[11px] mb-[10px]">
                              Background:
                            </label>

                            <div className="p-3 border rounded-md w-full mb-4  border-[#D9D9D9] whitespace-pre-wrap">
                              {item.bg}
                            </div>
                          </>
                        )}

                        <label className="block text-[16px] font-bold mt-[11px] mb-[10px]">
                          General:
                        </label>

                        <div className="p-3 border rounded-md w-full mb-4  border-[#D9D9D9] whitespace-pre-wrap">
                          {item.prompt}
                        </div>
                        <label className="block text-[16px] font-bold mt-[11px] mb-[10px]">
                          {item.aiWebtoonCharacter1?.name}
                        </label>
                        <div className="p-3 border rounded-md w-full mb-4  border-[#D9D9D9] whitespace-pre-wrap">
                          {item.promptCharacter1}
                        </div>

                        <label className="block text-[16px] font-bold mt-[11px] mb-[10px]">
                          {item.aiWebtoonCharacter2?.name}
                        </label>

                        <div className="p-3 border rounded-md w-full mb-4  border-[#D9D9D9] whitespace-pre-wrap">
                          {item.promptCharacter2}
                        </div>
                      </>
                    )}
                    <label className="block text-[16px] font-bold mb-[10px]">Result</label>
                    <div className="flex flex-wrap gap-2">
                      {item.images.map((img) => (
                        <div
                          className="relative w-[170px] cursor-pointer group"
                          onClick={() => {
                            if (img)
                              dispatch(
                                modalSliceActions.addToQueue({
                                  type: "popup/preview-image-modal",
                                  propsState: img,
                                })
                              );
                          }}
                          key={img}
                        >
                          <Image
                            src={img}
                            alt={""}
                            width={163}
                            height={163}
                            className="w-[163px] h-[163px] object-cover rounded-lg border border-dashed border-[#D9D9D9]"
                          />
                          <div className="absolute top-2 right-2 flex flex-row gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="rounded-full p-1 bg-white">
                              <ResizeIcon />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </ConfigurationSection>
            ))
          ) : (
            <div className="flex flex-col justify-center items-center w-full mt-10">
              <FolderIcon className="w-[129px]" />
              <div className="mt-3 text-[#171717]/30 text-sm font-normal">No Data</div>
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default Tested;
