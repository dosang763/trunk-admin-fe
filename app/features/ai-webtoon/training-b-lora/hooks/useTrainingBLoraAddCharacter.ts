import { AiImage3Service } from "@/app/API/AIGenImage3";
import { IResStoryUsedByCharacter } from "@/app/API/AIGenImage3.type";
import { CharacterService } from "@/app/API/CharacterService";
import { IResDetailCharacter, TypeTraining } from "@/app/API/CharacterService.type";
import { FileService } from "@/app/API/FileService";
import { AiWebtoonContentImageServerType } from "@/app/constants/enumBE";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "@/app/hooks/common";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo, useState } from "react";

export const listTypeDate = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

export const useTrainingBLoraAddCharacter = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { characterId } = router.query;

  const [nameCharacter, setNameCharacter] = useState<string>("");
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [filesUpload, setFilesUpload] = useState<FileList>();
  const [loading, setLoading] = useState<boolean>(false);
  const [characterDetail, setCharacterDetail] = useState<IResDetailCharacter | null>(null);
  const [initialData, setInitialData] = useState<IResDetailCharacter | null>(null);
  const [dataStoriesUsed, setDataStoriesUsed] = useState<IResStoryUsedByCharacter[]>([]);

  const isEdit = Number(characterId) > 0;

  const goToDetailPage = useCallback(
    (storyboardId: number) => {
      router.push(`/ai-management/image-3/${storyboardId}`);
    },
    [router]
  );

  const fetchListStoryUsed = useCallback(async () => {
    try {
      setLoading(true);
      const res = await AiImage3Service.getStoryUsedByCharacter3(Number(characterId));
      if (res) {
        setDataStoriesUsed(res.data.data);
      }
    } catch (error) {
      console.error("Error fetching story list:", error);
    } finally {
      setLoading(false);
    }
  }, [characterId]);

  const handleFileChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const fileUrl = URL.createObjectURL(files[0]);
      setFilesUpload(files);
      setAvatarPreview(fileUrl);
    }
  }, []);

  const handleAddCharacter = useCallback(async () => {
    setLoading(true);
    let avatarUrl = avatarPreview;

    if (filesUpload) {
      const responses = (
        await Promise.all(
          Array.from(filesUpload || []).map(async (file) => {
            try {
              const { data } = await FileService.uploadContentImage({
                file,
                server: AiWebtoonContentImageServerType.AI_SERVER,
              });
              return data?.data?.publicUrl;
            } catch (err) {
              console.error("Upload failed", file.name, err);
              return null;
            }
          })
        )
      ).filter((res): res is NonNullable<typeof res> => res !== null);

      avatarUrl = responses[0];
    }
    try {
      if (isEdit) {
        const response = await CharacterService.updateCharacter(Number(characterId), {
          avatar: avatarUrl,
          name: nameCharacter,
          type: TypeTraining.B_LORA_STYLE,
        });
        if (response) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Successfully",
              description: "Saved successfully",
              type: "success",
            })
          );
          const updatedData: IResDetailCharacter = {
            ...(characterDetail ?? {}),
            name: nameCharacter,
            avatar: avatarUrl,
            id: characterDetail?.id ?? Number(characterId),
          };
          setCharacterDetail(updatedData);
          setInitialData(updatedData);
        }
      } else {
        const response = await CharacterService.addCharacter({
          name: nameCharacter,
          avatar: avatarUrl,
          type: TypeTraining.B_LORA_STYLE,
        });
        const newCharacterId = response.data.data.id;
        if (response) {
          dispatch(
            toastMessageActions.addToastMessage({
              title: "Successfully",
              description: "Saved Successfully",
              type: "success",
            })
          );
          router.push(`/ai-management/training-b-lora/character/${newCharacterId}`);
        }
      }
    } catch (error) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Error",
          description: "Saved error",
          type: "danger",
        })
      );
    } finally {
      setLoading(false);
    }
  }, [
    avatarPreview,
    filesUpload,
    isEdit,
    characterId,
    nameCharacter,
    characterDetail,
    dispatch,
    router,
  ]);

  const fetchDetailCharacter = useCallback(async (id: number) => {
    try {
      const resCharacter = await CharacterService.getCharacterById(id);
      const characterInfo = resCharacter.data.data;
      setCharacterDetail(characterInfo);
      setNameCharacter(characterInfo?.name || "");
      setAvatarPreview(characterInfo.avatar);
      setInitialData(characterInfo);
    } catch (err) {
      console.error("Error fetching character detail:", err);
    }
  }, []);

  useEffect(() => {
    if (characterId) {
      Promise.all([fetchDetailCharacter(Number(characterId)), fetchListStoryUsed()]).finally(() => {
        setLoading(false);
      });
    }
  }, [characterId, fetchDetailCharacter, fetchListStoryUsed]);

  const hasDataChanged = useMemo(() => {
    if (!initialData) {
      return false;
    }

    const currentData: IResDetailCharacter = {
      name: nameCharacter,
      avatar: avatarPreview,
      id: Number(characterId),
    };

    const nameChanged = initialData.name !== currentData.name;
    const avatarChanged = initialData.avatar !== currentData.avatar;

    return nameChanged || avatarChanged;
  }, [initialData, nameCharacter, avatarPreview, characterId]);

  return {
    nameCharacter,
    setNameCharacter,
    avatarPreview,
    loading,
    characterDetail,
    dataStoriesUsed,
    isEdit,
    handleFileChange,
    handleAddCharacter,
    goToDetailPage,
    hasDataChanged,
    characterId,
  };
};
