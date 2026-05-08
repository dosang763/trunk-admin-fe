import { AIWebtoonStory } from "@/app/API/AIChapterService3.type";
import { AiImage3Service } from "@/app/API/AIGenImage3";
import { Button } from "@/app/components/bases/Button";
import { Input } from "@/app/components/bases/Input";
import SelectBox from "@/app/components/bases/SelectBox";
import { TableFilterParams } from "@/app/components/commons/TableImages";
import CloseChatIcon from "@/app/components/icons/CloseChatIcon";
import SearchIcon2 from "@/app/components/icons/SearchIcon2";
import { CLASSIFICATIONS } from "@/app/features/ai-webtoon/lettering/pages/LetteringUploadPage";
import { LetteringService } from "@/app/features/ai-webtoon/lettering/services/LetteringService";
import {
  LetteringItem,
  LetteringQueryParams,
} from "@/app/features/ai-webtoon/lettering/services/LetteringService.type";
import { GenreInfo } from "@/app/features/content/genre/genreType";
import { useChapterUpdate } from "@/app/hooks/useChapterUpdate";
import classNames from "classnames";
import _, { debounce } from "lodash";
import Image from "next/image";
import { useRouter } from "next/router";
import React, { useCallback, useEffect, useRef, useState } from "react";
import ModalImagesLettering from "../ModalImagesLettering";

export type TsearchBy = "search" | "viewAll";

export type TParamsFilterImage = {
  name: string;
  classification: string;
  aiLetteringLanguageId: number | null;
  aiLetteringTypeId: number | null;
};

interface FormImageProps {
  isGenerating: boolean;
  uploadedEffectsRef: React.MutableRefObject<string[]>;
  handleAddEffect: (image: string) => void;
  languages: GenreInfo[];
  letteringTypes: GenreInfo[];
  aiWebtoonStory?: AIWebtoonStory;
}

const defaultFilterTable: TableFilterParams = {
  page: 1,
  size: 40,
  total: 0,
};

const defaultFilterSelected: TableFilterParams = {
  page: 1,
  size: 15,
  total: 0,
};

const defaultParamsFilterImage: TParamsFilterImage = {
  name: "",
  classification: "all",
  aiLetteringLanguageId: 1,
  aiLetteringTypeId: -1,
};

const FormImage: React.FC<FormImageProps> = ({
  languages,
  letteringTypes,
  handleAddEffect,
  aiWebtoonStory,
}) => {
  const router = useRouter();
  const { idStory3, idImage3 } = router.query;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [isOpenModalImages, setIsOpenModalImages] = useState(false);
  const [isOpenModalImagesSelected, setIsOpenModalImagesSelected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [dataLettering, setDataLettering] = useState<LetteringItem[]>([]);
  const [imagesChecked, setImagesChecked] = useState<LetteringItem[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);

  const [filterTable, setFilterTable] = React.useState<TableFilterParams>(defaultFilterTable);
  const [filterImagesSelected, setFilterImagesSelected] =
    React.useState<TableFilterParams>(defaultFilterSelected);

  const [paramsFilterImage, setParamsFilterImage] =
    useState<TParamsFilterImage>(defaultParamsFilterImage);

  useEffect(() => {
    if (aiWebtoonStory) {
      setParamsFilterImage((prev) => ({
        ...prev,
        aiLetteringLanguageId: aiWebtoonStory.aiLetteringLanguageId,
      }));
    }
  }, [aiWebtoonStory]);

  useEffect(() => {
    const SFXItem = _.find(letteringTypes, { title: "SFX" });
    setParamsFilterImage((prev) => ({
      ...prev,
      aiLetteringTypeId: Number(SFXItem?.id),
    }));
  }, [letteringTypes]);

  useEffect(() => {
    setFilterTable((prev) => ({
      ...prev,
      page: defaultFilterTable.page,
    }));
  }, [paramsFilterImage]);

  const fetchListLettering = useCallback(async () => {
    try {
      setLoading(true);
      setIsLoadingMore(true);
      const { name, classification, aiLetteringLanguageId, aiLetteringTypeId } = paramsFilterImage;

      const params: LetteringQueryParams = {
        page: filterTable.page || 1,
        limit: filterTable.size || 10,
        ...(name && { name }),
        ...(classification && { classification }),
        ...(aiLetteringLanguageId && { aiLetteringLanguageId: Number(aiLetteringLanguageId) }),
        ...(aiLetteringTypeId &&
          aiLetteringTypeId !== -1 && { aiLetteringTypeId: Number(aiLetteringTypeId) }),
      };

      const res = await LetteringService.getListLettering(params);
      if (res.data) {
        setDataLettering(res.data.data.data);
        setFilterTable((prev) => ({
          ...prev,
          total: res.data.data.total,
        }));
      }
    } catch (error) {
      console.error("Error fetching story list:", error);
    } finally {
      setLoading(false);
      setIsLoadingMore(false);
    }
  }, [paramsFilterImage, filterTable.page, filterTable.size]);

  const fetchImagesChecked = useCallback(async () => {
    try {
      let name, classification, aiLetteringLanguageId, aiLetteringTypeId;

      if (isOpenModalImagesSelected && paramsFilterImage) {
        ({ name, classification, aiLetteringLanguageId, aiLetteringTypeId } = paramsFilterImage);
      }
      const params: LetteringQueryParams = {
        page: filterImagesSelected.page || 1,
        limit: filterImagesSelected.size || 10,
        aiWebtoonStoryId: Number(idStory3),
        ...(name && { name }),
        ...(classification && { classification }),
        ...(aiLetteringLanguageId && { aiLetteringLanguageId: Number(aiLetteringLanguageId) }),
        ...(aiLetteringTypeId &&
          aiLetteringTypeId !== -1 && { aiLetteringTypeId: Number(aiLetteringTypeId) }),
      };

      const res = await LetteringService.getListLettering(params);
      if (res.data) {
        setImagesChecked(res.data.data.data);
        setFilterImagesSelected((prev) => ({
          ...prev,
          total: res.data.data.total,
        }));
      }
    } catch (error) {
      console.error("Error fetching story list:", error);
    }
  }, [
    filterImagesSelected.page,
    filterImagesSelected.size,
    idStory3,
    isOpenModalImagesSelected,
    paramsFilterImage,
  ]);

  const handleSearch = useCallback(() => {
    fetchListLettering();
  }, [fetchListLettering]);

  const handleSearchImageSelected = useCallback(() => {
    fetchImagesChecked();
  }, [fetchImagesChecked]);

  useEffect(() => {
    fetchListLettering();
  }, [fetchListLettering, filterTable.page, filterTable.size]);

  useEffect(() => {
    fetchImagesChecked();
  }, [fetchImagesChecked]);

  useChapterUpdate(
    Number(idImage3),
    () => {
      fetchImagesChecked();
    },
    (error) => {
      console.error(error);
    }
  );

  const handleRemoveItems = async (ids: number[]) => {
    try {
      setIsDeleting(true);
      await AiImage3Service.removeAILetterings(Number(idStory3), {
        aiLetteringIds: ids,
      });
      fetchImagesChecked();
    } catch (error) {
      console.error("Error fetching story list:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  useEffect(() => {
    const handleScroll = debounce(() => {
      const el = containerRef.current;
      if (!el || isLoadingMore) return;

      const { scrollTop, scrollHeight, clientHeight } = el;

      if (scrollTop + clientHeight >= scrollHeight - 100) {
        setFilterImagesSelected((prev) => {
          const currentSize = prev.size ?? 0;
          const total = prev.total ?? 0;

          if (currentSize < total) {
            return {
              ...prev,
              size: currentSize + 15,
            };
          }
          return prev;
        });
      }
    }, 200);

    const el = containerRef.current;
    if (el) {
      el.addEventListener("scroll", handleScroll);
    }

    return () => {
      if (el) {
        el.removeEventListener("scroll", handleScroll);
      }
      handleScroll.cancel();
    };
  }, [isLoadingMore]);

  const addNewImages = useCallback(async (urls: string[]) => {
    await Promise.all(
      urls.map(async (url) => {
        handleAddEffect(url);
      })
    );
  }, []);

  return (
    <div className="flex flex-col gap-2 max-w-[515px]">
      <div className="flex flex-wrap gap-2">
        {letteringTypes.map((type) => {
          return (
            <div
              key={type.id}
              className={classNames(
                "border min-w-[80px] px-2 py-1 cursor-pointer h-[40px] flex items-center justify-center",
                paramsFilterImage.aiLetteringTypeId === type.id
                  ? "text-[#0075FF] border-[#0075FF]"
                  : ""
              )}
              onClick={() =>
                setParamsFilterImage((prev) => ({ ...prev, aiLetteringTypeId: type.id }))
              }
            >
              {type.title}
            </div>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2">
        <SelectBox
          options={CLASSIFICATIONS.map((item) => ({
            label: item.name,
            value: item.value,
          }))}
          placeholder="Classification"
          onChange={(value: string | number) =>
            setParamsFilterImage((prev) => ({
              ...prev,
              classification: value.toString(),
            }))
          }
          defaultValue={paramsFilterImage.classification}
          customClassName="text-[14px] !w-[130px] !border-[1px]"
        />
        <SelectBox
          options={languages.map((item) => ({
            label: item.title,
            value: item.id,
          }))}
          defaultValue={Number(paramsFilterImage.aiLetteringLanguageId)}
          placeholder="Language"
          onChange={(value: string | number) =>
            setParamsFilterImage((prev) => ({
              ...prev,
              aiLetteringLanguageId: Number(value),
            }))
          }
          customClassName="text-[14px] !w-[130px] !border-[1px]"
        />
        <div className="relative w-[130px]">
          <Input
            type="text"
            value={paramsFilterImage.name}
            placeholder="Name"
            onChange={(e) =>
              setParamsFilterImage((prev) => ({
                ...prev,
                name: e.target.value,
              }))
            }
            className="px-3 py-[6px] pl-9 border rounded-lg w-full h-[40px]"
          />
          <div
            className="btn rounded-none border-0 flex justify-center items-center absolute left-[13px] top-[10px]"
            onClick={() => setIsOpenModalImages(true)}
          >
            <div className="h-icon-sm grow-0 shrink-0 w-5">
              <SearchIcon2 />
            </div>
          </div>
        </div>
        <Button
          className="btn btn-primary px-6 py-2 rounded-lg gap-2 h-[40px]"
          onClick={() => {
            handleSearch();
            setIsOpenModalImages(true);
          }}
        >
          Search
        </Button>
      </div>

      <div className="flex gap-5 items-center">
        <div className="text-black/50 whitespace-nowrap">
          Total: <b className="text-[#171717]">{filterImagesSelected.total}</b>
        </div>
        <button
          className="btn btn-md btn-secondary w-full font-bold"
          onClick={() => {
            setParamsFilterImage(defaultParamsFilterImage);
            setFilterImagesSelected((prev) => ({
              ...prev,
              size: 100,
            }));
            setIsOpenModalImages(true);
          }}
        >
          View All
        </button>
      </div>

      <div ref={containerRef} className="grid grid-cols-3 gap-4 mt-2 max-h-[600px] overflow-auto">
        {imagesChecked?.map((effect, idx) => {
          return (
            <div
              key={idx}
              className="relative w-full aspect-square flex flex-col items-center justify-center border cursor-pointer"
              onClick={() => handleAddEffect(effect.url)}
            >
              <Button
                className="absolute top-0 right-0 z-10"
                disabled={isDeleting}
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemoveItems([effect.id]);
                }}
              >
                <CloseChatIcon />
              </Button>
              <Image
                src={effect.thumbnailUrl}
                alt={effect.thumbnailUrl}
                className="w-24"
                width={100}
                height={100}
              />
              <div
                className="text-center overflow-hidden text-ellipsis whitespace-nowrap max-w-full"
                title={effect?.name}
              >
                {effect?.name || "N/A"}
              </div>
            </div>
          );
        })}
      </div>
      <ModalImagesLettering
        loading={loading}
        paramsFilterImage={paramsFilterImage}
        setParamsFilterImage={setParamsFilterImage}
        isOpen={isOpenModalImages}
        onClose={() => setIsOpenModalImages(false)}
        languages={languages}
        letteringTypes={letteringTypes}
        dataLettering={dataLettering}
        handleSearch={handleSearch}
        filterTable={filterTable}
        setFilterTable={(values: any) => {
          setFilterTable(values);
        }}
        searchBy={"search"}
        onSaveCheckBoxUrls={(urls) => addNewImages(urls)}
      />

      <ModalImagesLettering
        loading={loading}
        paramsFilterImage={paramsFilterImage}
        setParamsFilterImage={setParamsFilterImage}
        isOpen={isOpenModalImagesSelected}
        onClose={() => {
          setParamsFilterImage(defaultParamsFilterImage);
          setIsOpenModalImagesSelected(false);
          setFilterImagesSelected(defaultFilterSelected);
        }}
        languages={languages}
        letteringTypes={letteringTypes}
        dataLettering={imagesChecked}
        handleSearch={handleSearchImageSelected}
        filterTable={filterImagesSelected}
        setFilterTable={(values: any) => {
          setFilterImagesSelected(values);
        }}
        searchBy={"viewAll"}
        isDeleting={isDeleting}
        handleRemoveItems={handleRemoveItems}
        fetchImagesChecked={fetchImagesChecked}
        onSaveCheckBoxUrls={(urls) => addNewImages(urls)}
      />
    </div>
  );
};

export default FormImage;
