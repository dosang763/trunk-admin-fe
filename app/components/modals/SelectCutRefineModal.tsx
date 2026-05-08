import {
  IGeneratedPrepare,
  IResPrepareCharacterAllItem,
} from "@/app/features/ai-webtoon/create-character/types/ListPrepareCharacterTypes";
import moment from "moment";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import { Button } from "../bases/Button";
import ModalUI from "../bases/ModalUI";
import SelectBox from "../bases/SelectBox";
import ConfigurationSection from "../commons/ConfigurationSection";
import CheckedSumIcon from "../icons/CheckedSumICon";
import FolderIcon from "../icons/FolderIcon";

interface SelectCutRefineModalProps {
  isOpen: boolean;
  onClose: (selectedImageUrls?: string[]) => void;
  listGenerated: IGeneratedPrepare[];
  modalResetTrigger: boolean;
  selectedImages: string[];
  prepareCharacterAll?: IResPrepareCharacterAllItem[];
  setIdPrepCharacter: (id: number | null) => void;
  idPrepCharacter: number | null;
}

const SelectCutRefineModal: React.FC<SelectCutRefineModalProps> = ({
  isOpen,
  onClose,
  listGenerated,
  prepareCharacterAll,
  setIdPrepCharacter,
  idPrepCharacter,
  //   modalResetTrigger,
  //   selectedImages,
}) => {
  const [localSelectedImages, setLocalSelectedImages] = useState<string[]>([]);

  useEffect(() => {
    setLocalSelectedImages([]);
  }, [isOpen]);

  const handleImageSelect = (img: string) => {
    setLocalSelectedImages((prev) => {
      if (prev.includes(img)) {
        return prev.filter((image) => image !== img);
      } else {
        return [...prev, img];
      }
    });
  };

  const handleDone = () => {
    onClose(localSelectedImages);
  };

  const handleCancel = () => {
    onClose();
    setLocalSelectedImages([]);
  };

  const handleSelectAll = (images: string[]) => {
    if (images.every((img) => localSelectedImages.includes(img))) {
      setLocalSelectedImages((prev) => prev.filter((img) => !images.includes(img)));
    } else {
      setLocalSelectedImages((prev) => {
        const newImages = images.filter((img) => !prev.includes(img));
        return [...prev, ...newImages];
      });
    }
  };

  if (!isOpen) return null;
  let displayIndex = 0;

  return (
    <ModalUI
      isOpen={isOpen}
      onClose={handleCancel}
      className="min-w-[1100px] h-[100vh] max-h-[900px]"
    >
      {prepareCharacterAll && (
        <div className="flex items-center gap-5 mb-4">
          <div className="text-[14px] text-[#171717]/90">Select Character: </div>
          <SelectBox
            options={prepareCharacterAll?.map((item) => ({
              label: item.name,
              value: item.id,
            }))}
            placeholder="Name"
            onChange={(value: string | number) => setIdPrepCharacter(Number(value))}
            defaultValue={Number(idPrepCharacter)}
            customClassName="text-[14px] !w-[250px] !border-[1px]"
            maxHeightDropdown="max-h-[210px]"
          />
        </div>
      )}

      <div className="h-[calc(100vh-380px)] overflow-y-auto overflow-x-hidden">
        {listGenerated?.length > 0 &&
        listGenerated.some((item) => item.cutImages && item.cutImages.length > 0) ? (
          listGenerated
            .filter((item) => item.cutImages && item.cutImages.length > 0)
            .map((item) => {
              displayIndex++;
              return (
                <ConfigurationSection
                  key={item.id}
                  title={`${displayIndex}) ${moment(item.createdAt).format(
                    "DD/MM/YYYY h:mm A"
                  )} - ${item.admin.username} (Total ${item.cutImages?.length || 0} images)`}
                  isButtonUpdate={false}
                  contentProps={{
                    className: "bg-none",
                  }}
                  expand={true}
                >
                  <div className="flex flex-col rounded-lg max-w-[1440px] m-auto p-2">
                    <Button
                      onClick={() => handleSelectAll(item.cutImages.map((img) => img.image) || [])}
                      className="btn btn-primary btn-md w-[124px] mb-2"
                    >
                      Select All
                    </Button>
                    <div className="flex flex-wrap gap-2">
                      {item.cutImages?.map((img) => (
                        <div
                          className={"relative w-[170px] cursor-pointer group "}
                          key={img.image}
                          onClick={() => handleImageSelect(img.image)}
                        >
                          <div
                            className={`w-[163px] h-[163px] object-cover rounded-lg border overflow-hidden ${
                              localSelectedImages.includes(img.image) ? "border-primary" : ""
                            }`}
                          >
                            <Image
                              src={img.image}
                              alt={""}
                              width={163}
                              height={163}
                              className="w-[163px] h-[163px] object-cover"
                            />
                          </div>

                          {localSelectedImages.includes(img.image) ? (
                            <div className="flex justify-center items-center gap-[6px] mt-[10px]">
                              <CheckedSumIcon />
                            </div>
                          ) : (
                            <div className="h-[24px] mt-[10px]"></div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </ConfigurationSection>
              );
            })
        ) : (
          <div className="flex flex-col justify-center items-center w-full mt-10">
            <FolderIcon className="w-[129px]" />
            <div className="mt-3 text-[#171717]/30 text-sm font-normal">No Data</div>
          </div>
        )}
      </div>
      <div className="flex mt-[70px] gap-[20px] justify-center">
        <Button
          onClick={handleDone}
          className="btn btn-secondary btn-md w-[124px]"
          disabled={localSelectedImages.length === 0}
        >
          Done
        </Button>
        <Button onClick={handleCancel} className="btn btn-primary btn-md w-[124px]">
          Cancel
        </Button>
      </div>
    </ModalUI>
  );
};

export default SelectCutRefineModal;
