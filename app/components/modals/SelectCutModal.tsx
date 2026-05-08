import { IGeneratedPrepare } from "@/app/features/ai-webtoon/create-character/types/ListPrepareCharacterTypes";
import moment from "moment";
import Image from "next/image";
import React, { useEffect, useState } from "react";
import { Button } from "../bases/Button";
import ModalUI from "../bases/ModalUI";
import ConfigurationSection from "../commons/ConfigurationSection";
import CheckedSumIcon from "../icons/CheckedSumICon";
import FolderIcon from "../icons/FolderIcon";

interface ASelectCutModalProps {
  isOpen: boolean;
  onClose: (image?: string, itemId?: string) => void;
  listGenerated: IGeneratedPrepare[];
  resetSelection: () => void;
  modalResetTrigger: boolean;
}

const SelectCutModal: React.FC<ASelectCutModalProps> = ({
  isOpen,
  onClose,
  listGenerated,
  modalResetTrigger,
}) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);

  const handleImageSelect = (img: string, itemId: number) => {
    setSelectedImage(img);
    setSelectedItemId(itemId);
  };

  const handleDone = () => {
    if (selectedImage && selectedItemId !== null) {
      onClose(selectedImage, selectedItemId.toString());
    }
  };

  const handleCancel = () => {
    onClose();
    setSelectedImage(null);
    setSelectedItemId(null);
  };

  useEffect(() => {
    setSelectedImage(null);
    setSelectedItemId(null);
  }, [modalResetTrigger]);

  if (!isOpen) return null;

  return (
    <ModalUI
      isOpen={isOpen}
      onClose={handleCancel}
      className="min-w-[1100px] h-[100vh] max-h-[900px]"
    >
      <div className="h-[calc(100vh-400px)] overflow-y-auto overflow-x-hidden">
        {listGenerated.length > 0 ? (
          listGenerated
            .filter((item) => item.collectionImages && item.collectionImages.length > 0)
            .map((item, index) => (
              <ConfigurationSection
                key={item.id}
                title={`${index + 1}) ${moment(item.createdAt).format("DD/MM/YYYY h:mm A")} - ${
                  item.admin.username
                } (Total ${item.collectionImages.length} images)`}
                isButtonUpdate={false}
                contentProps={{
                  className: "bg-none",
                }}
                expand={true}
              >
                <div className="flex rounded-lg max-w-[1440px] m-auto p-2">
                  <div className="flex flex-wrap gap-2">
                    {item.collectionImages.map((img) => (
                      <div
                        className={"relative w-[170px] cursor-pointer group "}
                        key={img.id + item.id}
                        onClick={() => handleImageSelect(img.image, item.id)}
                      >
                        <div
                          className={`w-[163px] h-[163px] object-cover rounded-lg border overflow-hidden ${
                            selectedImage === img.image ? "border-primary" : ""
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

                        {selectedImage === img.image ? (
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
            ))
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
          className="btn btn-primary btn-md w-[124px]"
          disabled={!selectedImage}
        >
          Done
        </Button>

        <Button className="btn btn-secondary btn-md w-[124px]" onClick={handleCancel}>
          Cancel
        </Button>
      </div>
    </ModalUI>
  );
};

export default SelectCutModal;
