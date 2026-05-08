import moment from "moment";
import Image from "next/image";
import { useRouter } from "next/router";
import { useCallback, useEffect, useState } from "react";
import { AiCharacterService } from "../features/ai-webtoon/create-character/services/ListPrepareCharacterService";
import { IResListRefined } from "../features/ai-webtoon/create-character/types/ListPrepareCharacterTypes";
import ConfigurationSection from "./commons/ConfigurationSection";
import PageHeaderWithoutState from "./commons/PageHeaderWithoutState";
import FolderIcon from "./icons/FolderIcon";
import LoadingIcon from "./icons/LoadingIcon";

const RefinedCharacter = () => {
  const router = useRouter();
  const { idRefine } = router.query;
  const [loading, setLoading] = useState(false);
  const [listGenerated, setListGenerated] = useState<IResListRefined[]>([]);
  const [characterName, setCharacterName] = useState<string>("");
  const getListTested = useCallback(async () => {
    const res = await AiCharacterService.getListRefinePrepareCharacter(Number(idRefine));
    setListGenerated(res.data.items);
  }, [idRefine]);

  useEffect(() => {
    const fetchCharacterName = async () => {
      if (!idRefine) return;
      try {
        const res = await AiCharacterService.getCharacterCreatedId(Number(idRefine));
        setCharacterName(res.data.data.name);
      } catch (error) {
        console.error("Error fetching character name:", error);
      }
    };

    fetchCharacterName();
  }, [idRefine]);

  useEffect(() => {
    getListTested();
  }, [getListTested]);

  const handleBack = () => {
    const page = Number(sessionStorage.getItem("recordCharacterId")) || 1;

    if (page > 1) {
      router.push(`/ai-management/create-character?page=${page}`);
    } else {
      router.push("/ai-management/create-character");
    }
  };

  return (
    <>
      <PageHeaderWithoutState
        tab={"refined"}
        onSetTab={(tab) => {
          router.push(`/ai-management/create-character/refine/${idRefine}/${tab}`);
        }}
        tabOptions={[
          { label: "Refined", value: "refined" },
          { label: "New", value: "" },
        ]}
        additionalClass="mt-0"
        pageTitle={
          <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
            Admin {">"} AI Webtoon {">"} Create Character {">"} Refine {characterName}
          </div>
        }
        onGoBack={handleBack}
      />
      <div className="h-full pb-7 px-9">
        <div className="h-[calc(100vh-220px)] overflow-auto">
          {loading ? (
            <div className="absolute top-0 left-0 bottom-0 right-0 flex items-center justify-center">
              <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
            </div>
          ) : listGenerated.length > 0 ? (
            listGenerated.map((item, index) => (
              <ConfigurationSection
                key={item.id}
                title={`${index + 1}) ${moment(item.createdAt).format("DD/MM/YYYY h:mm A")} - ${
                  item.admin.username
                } (Total ${item.images.length} images)`}
                isLoading={loading}
                isButtonUpdate={false}
                contentProps={{
                  className: "bg-none",
                }}
              >
                <div className="flex rounded-lg max-w-[1440px] m-auto p-2">
                  <div className="w-full">
                    <div className="flex flex-wrap gap-2">
                      {item.images.map((img) => (
                        <div className="relative w-[170px] cursor-pointer group" key={img}>
                          <Image
                            src={img}
                            alt={""}
                            width={163}
                            height={163}
                            className="w-[163px] h-[163px] object-cover rounded-lg border border-dashed border-[#D9D9D9]"
                          />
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

export default RefinedCharacter;
