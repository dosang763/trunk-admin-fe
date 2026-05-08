import { AiImage3Service } from "@/app/API/AIGenImage3";
import { IResStoryUsedByCharacter } from "@/app/API/AIGenImage3.type";
import { CharacterService } from "@/app/API/CharacterService";
import { IResDetailCharacter, ISamplePrompts, TypeTraining } from "@/app/API/CharacterService.type";
import { FileService } from "@/app/API/FileService";
import { Button } from "@/app/components/bases/Button";
import { Input } from "@/app/components/bases/Input";
import SelectBox, { TOption } from "@/app/components/bases/SelectBox";
import Table, { IColumn } from "@/app/components/commons/Table";
import LoadingIcon from "@/app/components/icons/LoadingIcon";
import UploadLargeIcon from "@/app/components/icons/UploadLargeIcon";
import DefaultLayout from "@/app/components/layouts/DefaultLayout";
import SampleTable from "@/app/components/SampleTable";
import { AiWebtoonContentImageServerType } from "@/app/constants/enumBE";
import { toastMessageActions } from "@/app/features/toastMessage/toastMessageSlice";
import { useAppDispatch } from "@/app/hooks/common";
import type { NextPage } from "next";
import Image from "next/image";
import { useRouter } from "next/router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

const listTypeDate: TOption[] = [
  { label: "Male", value: "male" },
  { label: "Female", value: "female" },
];

const AddCharacterPage: NextPage = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { characterId } = router.query;

  const [nameCharacter, setNameCharacter] = useState<string>("");
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [filesUpload, setFilesUpload] = useState<FileList>();
  const [selectedGender, setSelectedGender] = useState<string>("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [characterDetail, setCharacterDetail] = useState<IResDetailCharacter | null>(null);
  const [initialData, setInitialData] = useState<IResDetailCharacter | null>(null);
  const [dataStoriesUsed, setDataStoriesUsed] = useState<IResStoryUsedByCharacter[]>([]);
  const [dataSamples, setDataSamples] = useState<ISamplePrompts[]>([]);

  const goToDetailPage = (storyboardId: number) => {
    router.push(`/ai-management/image-3/${storyboardId}`);
  };
  //region column table
  const columns: IColumn<IResStoryUsedByCharacter>[] = [
    {
      title: "No.",
      render: (text, item, index) => {
        const formattedId = (Number(index) + 1).toString().padStart(2, "0");
        return <p className="font-primary">{formattedId}</p>;
      },
      customClassTd: "!py-[5px] h-[42px] !text-[14px] w-[5%]",
    },
    {
      title: "Story",
      dataIndex: "title",
      sortable: false,
      render: (text) => {
        return <p className="text-[14px]">{text as string}</p>;
      },
      customClassTd: "!py-[5px] h-[42px] w-[50%]",
    },
    {
      title: "",
      renderHeader: () => {
        return <p className="text-[14px] w-[120px] text-center">Details</p>;
      },
      render: (_text, item) => {
        return (
          <Button
            className="btn btn-primary btn-md h-[30px] text-[13px]"
            onClick={() => {
              if (item) {
                goToDetailPage(item.id);
              }
            }}
          >
            Go to Story
          </Button>
        );
      },
      customClassTd: "!py-[5px] h-[42px] w-[120px]",
      customWrapper: "!w-[120px]",
    },
  ];
  const fetchListStoryUsed = useCallback(async () => {
    try {
      setLoading(true);
      const res = await AiImage3Service.getStoryUsedByCharacter3(Number(characterId));
      if (res) {
        setDataStoriesUsed(res.data.data); // Wrap res.data in array to match expected type
      }
    } catch (error) {
      console.error("Error fetching story list:", error);
    } finally {
      setLoading(false);
    }
  }, [characterId]);
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const fileUrl = URL.createObjectURL(files[0]);
      setFilesUpload(files);
      setAvatarPreview(fileUrl);
    }
  };

  const handleGenderChange = (value: string | number) => {
    setSelectedGender(value as string);
  };
  const isEdit = Number(characterId) > 0;

  const handleAddCharacter = async () => {
    setLoading(true);
    let avatarUrl = avatarPreview;

    if (filesUpload) {
      const resUpload = await FileService.uploadContentImage({
        file: filesUpload[0],
        server: AiWebtoonContentImageServerType.AI_SERVER,
      });

      avatarUrl = resUpload.data.data.publicUrl;
    }
    try {
      if (isEdit) {
        const response = await CharacterService.updateCharacter(Number(characterId), {
          avatar: avatarUrl,
          gender: selectedGender,
          name: nameCharacter,
          type: TypeTraining.SDXL,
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
            ...characterDetail!,
            name: nameCharacter,
            avatar: avatarUrl,
            gender: selectedGender,
          };
          setCharacterDetail(updatedData);
          setInitialData(updatedData);
        }
      } else {
        ///new characters
        const response = await CharacterService.addCharacter({
          name: nameCharacter,
          gender: selectedGender,
          avatar: encodeURI(avatarUrl),
          type: TypeTraining.SDXL,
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
          router.push(`/ai-management/training-sdxl/character/${newCharacterId}`);
        }
      }
    } catch (error) {
      dispatch(
        toastMessageActions.addToastMessage({
          title: "Error",
          description: "Saved error",
          type: "success",
        })
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchDetailCharacter = useCallback(async (id: number) => {
    try {
      const resCharacter = await CharacterService.getCharacterById(id);
      const characterInfo = resCharacter.data.data;
      setCharacterDetail(resCharacter.data.data);
      setNameCharacter(characterInfo?.name || "");
      setSelectedGender(characterInfo.gender || "");
      setAvatarPreview(characterInfo.avatar);
      setInitialData(characterInfo);
      setDataSamples(characterInfo.samplePrompts || []);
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
      gender: selectedGender,
      id: Number(characterId),
    };

    const nameChanged = initialData.name !== currentData.name;
    const avatarChanged = initialData.avatar !== currentData.avatar;
    const genderChanged = initialData.gender !== currentData.gender;

    const hasChanged = nameChanged || avatarChanged || genderChanged;

    return hasChanged;
  }, [initialData, nameCharacter, avatarPreview, selectedGender, characterId]);

  const handAddSamplePromp = useCallback(
    async (value: string) => {
      try {
        if (characterId) {
          const res = await CharacterService.createSamplePromp(Number(characterId), {
            prompt: value.trim(),
          });
          if (res) {
            dispatch(
              toastMessageActions.addToastMessage({
                title: "Successfully",
                description: "Add Sample Prompt Successfully",
                type: "success",
              })
            );
            fetchDetailCharacter(Number(characterId));
          }
        }
      } catch (error) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: "Add Sample Prompt Failed",
            type: "danger",
          })
        );
      } finally {
        // No return needed here
      }
    },
    [characterId, dispatch, fetchDetailCharacter]
  );

  const handDeleteSamplePromp = useCallback(
    async (uuid: string) => {
      try {
        if (characterId) {
          const res = await CharacterService.deleteSamplePromp(Number(characterId), {
            uuid,
          });
          if (res) {
            dispatch(
              toastMessageActions.addToastMessage({
                title: "Successfully",
                description: "Delete Sample Prompt Successfully",
                type: "success",
              })
            );
            fetchDetailCharacter(Number(characterId));
          }
        }
      } catch (error) {
        dispatch(
          toastMessageActions.addToastMessage({
            title: "Error",
            description: "Delete Sample Prompt Failed",
            type: "danger",
          })
        );
      } finally {
        // No return needed here
      }
    },
    [characterId, dispatch, fetchDetailCharacter]
  );

  return (
    <DefaultLayout title={isEdit ? "Detail " + (characterDetail?.name ?? "...") : "Add Character"}>
      <div className="h-full pb-7 px-9">
        <div className="text-[28px] leading-10 font-bold text-[#171717]/90 self-center py-[30px] pb-[10px]">
          Admin {">"} AI Webtoon {">"} Training {">"}{" "}
          {isEdit ? <span>{characterDetail?.name}</span> : <span> Add Character</span>}
        </div>
        {loading ? (
          <div className="absolute top-0 left-0 bottom-0 right-0 flex items-center justify-center">
            <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-6 mt-[30px]">
              <div>
                {/* Character Name */}
                <label className="block text-[16px] font-bold text-gray-700 mb-2">
                  Character Name
                </label>
                <Input
                  type="text"
                  value={nameCharacter}
                  className="w-[332px] border rounded-lg px-4 py-2 mb-2"
                  placeholder="Enter character name"
                  onChange={(e) => setNameCharacter(e.target.value)}
                />

                {/* Gender */}
                <label className="block text-[16px] font-bold text-gray-700 mb-2">Gender</label>
                <SelectBox
                  options={listTypeDate}
                  defaultValue={selectedGender}
                  onChange={handleGenderChange} // Correct usage
                  customClassName="w-[240px]"
                  placeholder="Select Gender"
                />
              </div>

              {/* Avatar Upload with Preview */}
              <div className="flex flex-col">
                <label className="block text-[16px] font-bold text-gray-700 mb-2">
                  Character Avatar
                </label>
                <div className="relative">
                  {avatarPreview ? (
                    <div className="relative">
                      <Image
                        src={avatarPreview}
                        alt="Avatar Preview"
                        width={296}
                        height={296}
                        className="w-[296px] h-[296px] object-cover rounded-lg mb-2"
                        style={{ objectFit: "cover" }}
                      />
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center w-[296px] h-[319px] border-[1px] border-solid border-[#0000004D] rounded-lg cursor-pointer bg-[#E7E7E7]">
                      <UploadLargeIcon />
                      <span className="mt-2 text-sm text-[#1E1E1E]">Upload image</span>
                      <p className="text-[15px] text-[#A9ACB4] mt-[18px]">JPG, PNG up to 50MB</p>
                    </label>
                  )}
                  <input
                    type="file"
                    onChange={handleFileChange}
                    ref={fileInputRef}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    accept=".jpg,.jpeg,.png"
                  />
                </div>
              </div>
            </div>

            {characterId && (
              <>
                <SampleTable
                  handAddSamplePromp={handAddSamplePromp}
                  handDeleteSamplePromp={handDeleteSamplePromp}
                  data={dataSamples}
                  isLoading={loading}
                />
                <div className="col-span-1">
                  <Table
                    columns={columns}
                    data={dataStoriesUsed}
                    displayIndexNumber={false}
                    textNoDataSearch="No admin account found for this search"
                    loading={loading}
                    isDisplayHeaderCenter={true}
                    customDisplayData="flex flex-row items-center justify-center"
                    showPagination={false}
                    customClassForWrapper="max-h-[245px] overflow-y-auto"
                    customNoData="!py-[40px]"
                  />
                </div>
              </>
            )}

            {/* Submit Button */}
            <div className="flex justify-center mt-[100px] gap-[30px]">
              <Button
                className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] w-[100px]"
                onClick={() => router.back()}
              >
                Go Back
              </Button>
              <Button
                type="submit"
                className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] w-[100px]"
                disabled={
                  !nameCharacter || !avatarPreview || !selectedGender || (isEdit && !hasDataChanged)
                }
                onClick={handleAddCharacter}
              >
                Save
              </Button>

              {characterId && (
                <>
                  <Button
                    className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] w-[100px]"
                    onClick={() =>
                      router.push(`/ai-management/training-sdxl/character/${characterId}/training`)
                    }
                  >
                    Train AI
                  </Button>
                  <Button
                    className="btn btn-primary px-3 py-[10px] rounded-lg max-h-[40px] w-[100px]"
                    onClick={() => {
                      router.push(`/ai-management/training-sdxl/statistics/${characterId}`);
                    }}
                  >
                    Statistics
                  </Button>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </DefaultLayout>
  );
};

export default AddCharacterPage;
