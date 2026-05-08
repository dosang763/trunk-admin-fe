import { AiImage3Service } from "@/app/API/AIGenImage3";
import ModalUI from "@/app/components/bases/ModalUI";
import { CLASSIFICATIONS } from "@/app/features/ai-webtoon/lettering/pages/LetteringUploadPage";
import { LetteringItem } from "@/app/features/ai-webtoon/lettering/services/LetteringService.type";
import { GenreInfo } from "@/app/features/content/genre/genreType";
import Image from "next/image";
import { useRouter } from "next/router";
import React, { useCallback, useState } from "react";
import { Button } from "../../bases/Button";
import { Input } from "../../bases/Input";
import SelectBox from "../../bases/SelectBox";
import TableImages, { IColumn, TableFilterParams } from "../../commons/TableImages";
import SearchIcon2 from "../../icons/SearchIcon2";
import { TParamsFilterImage, TsearchBy } from "./forms/FormImage";

interface ModalImagesLetteringProps {
  loading: boolean;
  isOpen: boolean;
  onClose: () => void;
  paramsFilterImage: TParamsFilterImage;
  setParamsFilterImage: React.Dispatch<React.SetStateAction<TParamsFilterImage>>;
  languages: GenreInfo[];
  letteringTypes: GenreInfo[];
  dataLettering: LetteringItem[];
  handleSearch: () => void;
  filterTable?: TableFilterParams;
  setFilterTable?: React.Dispatch<React.SetStateAction<TableFilterParams>>;
  searchBy?: TsearchBy;
  isDeleting?: boolean;
  handleRemoveItems?: (ids: number[]) => void;
  fetchImagesChecked?: () => void;
  onSaveCheckBoxUrls?: (urls: string[]) => void;
}

const ModalImagesLettering: React.FC<ModalImagesLetteringProps> = ({
  loading,
  isOpen,
  onClose,
  paramsFilterImage,
  setParamsFilterImage,
  languages,
  letteringTypes,
  dataLettering,
  handleSearch,
  filterTable,
  setFilterTable,
  searchBy,
  isDeleting,
  handleRemoveItems,
  fetchImagesChecked,
  onSaveCheckBoxUrls,
}) => {
  const router = useRouter();
  const { idStory3 } = router.query;
  const [totalItemsDeleted, setTotalItemsDeleted] = useState<number>(0);
  const types = [
    {
      title: "All",
      id: -1,
    },
    ...letteringTypes,
  ];

  const columns: IColumn<LetteringItem>[] = [
    {
      title: "thumbnailUrl",
      dataIndex: "thumbnailUrl",
      render: (_text, item) => {
        return (
          <div>
            <div className="relative w-full aspect-square flex items-center justify-center border shadow-sm">
              <Image
                src={item?.thumbnailUrl || ""}
                alt={item?.thumbnailUrl || ""}
                className="w-24"
                width={96}
                height={96}
              />
            </div>
            <div
              className="text-center overflow-hidden text-ellipsis whitespace-nowrap"
              title={item?.name}
            >
              {item?.name || "N/A"}
            </div>
          </div>
        );
      },
    },
  ];

  const handleSaveCheckBox = useCallback(
    async (listSave: number[], urls: string[]) => {
      if (handleRemoveItems) {
        handleRemoveItems(listSave);
      } else {
        await AiImage3Service.addAILetterings(Number(idStory3), {
          aiLetteringIds: listSave,
        });
        onSaveCheckBoxUrls?.(urls);
      }
      if (fetchImagesChecked) fetchImagesChecked();
      onClose();
    },
    [handleRemoveItems, idStory3, onClose, dataLettering]
  );

  return (
    <ModalUI
      id="ModalEditBubble"
      isOpen={isOpen}
      onClose={onClose}
      className="min-w-[1200px] h-[880px] !overflow-auto p-5 scrollbar-none"
    >
      <div className="flex flex-col">
        <div className="flex items-center justify-between">
          <div className="text-black/50 whitespace-nowrap">
            Total:{" "}
            <b className="text-[#171717]">
              {searchBy === "viewAll"
                ? Number(filterTable?.total) - totalItemsDeleted
                : filterTable?.total || 0}
            </b>
          </div>
          <div className="flex justify-end flex-wrap gap-2">
            <SelectBox
              options={types.map((item) => ({
                label: item.title,
                value: item.id,
              }))}
              placeholder="Type"
              onChange={(value: string | number) =>
                setParamsFilterImage((prev) => ({
                  ...prev,
                  aiLetteringTypeId: Number(value),
                }))
              }
              defaultValue={Number(paramsFilterImage.aiLetteringTypeId)}
              customClassName="text-[14px] !w-[150px] !border-[1px]"
            />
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
              customClassName="text-[14px] !w-[150px] !border-[1px]"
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
              customClassName="text-[14px] !w-[150px] !border-[1px]"
            />
            <div className="relative w-[150px]">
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
              <div className="btn rounded-none border-0 flex justify-center items-center absolute left-[13px] top-[10px]">
                <div className="h-icon-sm grow-0 shrink-0 w-5">
                  <SearchIcon2 />
                </div>
              </div>
            </div>
            <Button className="btn btn-primary px-6 py-2 rounded-lg gap-2" onClick={handleSearch}>
              Search
            </Button>
          </div>
        </div>

        <TableImages
          columns={columns}
          data={dataLettering}
          loading={loading}
          filter={filterTable}
          onChangePage={(page) => {
            if (setFilterTable) {
              setFilterTable((prev) => ({
                ...prev,
                page,
              }));
            }
          }}
          onChangeItemPerPage={(size, currentPage) => {
            if (setFilterTable) {
              setFilterTable((prev) => ({
                ...prev,
                size,
                page: currentPage,
              }));
            }
          }}
          onSaveCheckBox={handleSaveCheckBox}
          displayCheckbox={searchBy === "search"}
          displayClose={searchBy === "viewAll"}
          isDeleting={isDeleting}
          setTotalItemsDeleted={(total) => {
            setTotalItemsDeleted(total);
          }}
        />
      </div>
    </ModalUI>
  );
};

export default ModalImagesLettering;
