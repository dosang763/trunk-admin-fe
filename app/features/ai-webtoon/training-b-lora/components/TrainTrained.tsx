import { CharacterService } from "@/app/API/CharacterService";
import { IStatistics } from "@/app/API/CharacterService.type";
import { Button } from "@/app/components/bases/Button";
import ConfigurationSection from "@/app/components/commons/ConfigurationSection";
import FolderIcon from "@/app/components/icons/FolderIcon";
import LoadingIcon from "@/app/components/icons/LoadingIcon";
import { useAppSelector } from "@/app/hooks/common";
import Cookies from "js-cookie";
import moment from "moment";
import { useRouter } from "next/router";
import { memo, useCallback, useEffect, useState } from "react";
import { TrainingTable } from "./TrainingTable";

interface TrainTrainedProps {
  characterId: string;
}

export const TrainTrained = memo(({ characterId }: TrainTrainedProps) => {
  const { user } = useAppSelector((state) => state.auth);
  const [loading, setLoading] = useState(false);
  const [listTraining, setListTraining] = useState<IStatistics[]>([]);
  const router = useRouter();

  const fetchListTraining = useCallback(async () => {
    try {
      setLoading(true);
      const params = {
        limit: 100,
        page: 1,
        aiWebtoonCharacterId: Number(characterId),
      };
      const res = await CharacterService.getStatistics(params);
      setListTraining(res.data.data.data);
    } catch (error) {
      console.error("Error fetching story list:", error);
    } finally {
      setLoading(false);
    }
  }, [characterId]);

  const handleGoBack = useCallback(() => {
    const savedPage = sessionStorage.getItem("trainingListPage");
    const size = user && user.id ? Number(Cookies.get(`perPageTraining_${user.id}`)) || 50 : 50;
    if (savedPage) {
      router.push(`/ai-management/training-b-lora?page=${savedPage}&size=${size}`);
    } else {
      router.push("/ai-management/training-b-lora");
    }
  }, [router, user]);

  useEffect(() => {
    fetchListTraining();
  }, [fetchListTraining]);

  return (
    <>
      <div className="h-[calc(100vh-220px)] overflow-auto">
        {loading ? (
          <div className="absolute top-0 left-0 bottom-0 right-0 flex items-center justify-center">
            <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
          </div>
        ) : listTraining.length > 0 ? (
          listTraining.map((item, index) => (
            <ConfigurationSection
              key={item.id}
              title={`${index + 1}) ${moment(item.createdAt).format("DD-MM-YYYY")} (Total ${
                item.images.length
              } images)`}
              isLoading={loading}
              isButtonUpdate={false}
              contentProps={{
                className: "bg-none",
              }}
            >
              <div className="flex flex-col  justify-center rounded-lg max-w-[1440px] py-2">
                <p className="font-semibold leading-[21px] text-base text-black/90 line-clamp-1 text-ellipsis !inline-block">
                  Description Prompt
                </p>
                {item.descriptionPrompt && (
                  <div className="p-3 mt-[10px] border rounded-md w-full mb-4  border-[#D9D9D9] whitespace-pre-wrap">
                    {item.descriptionPrompt}
                  </div>
                )}

                <TrainingTable
                  data={item.images.map((img) => ({
                    id: img.id,
                    url: img.url,
                    prompt: img.prompt,
                  }))}
                  readOnly={true}
                />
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
      <div className="flex justify-center mt-[30px] gap-[30px]">
        <Button
          className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] w-[100px]"
          onClick={handleGoBack}
        >
          Go Back
        </Button>
      </div>
    </>
  );
});

TrainTrained.displayName = "TrainTrained";
