import { SketchImage } from "@/app/API/AIChapterService3.type";
import { Button } from "@/app/components/bases/Button";
import ModalUI from "@/app/components/bases/ModalUI";
import CheckedSumIcon from "@/app/components/icons/CheckedSumICon";
import FolderIcon from "@/app/components/icons/FolderIcon";
import React, { useState } from "react";

interface ModalSelectSketchProps {
  isOpen: boolean;
  onClose: () => void;
  cutId: number;
  listSketchImage: SketchImage[];
  onSelectImage: (image: SketchImage) => void;
}

const ModalSelectSketch: React.FC<ModalSelectSketchProps> = ({
  isOpen,
  onClose,
  cutId,
  listSketchImage,
  onSelectImage,
}) => {
  const [selectedImage, setSelectedImage] = useState<SketchImage | null>(null);

  const handleSelectImage = (image: SketchImage) => {
    setSelectedImage(image);
  };

  const handleDone = () => {
    if (selectedImage) {
      onSelectImage(selectedImage);
    }
    onClose();
  };
  if (!isOpen) return null;

  return (
    <ModalUI isOpen={isOpen} onClose={onClose} className="w-[1600px] max-h-[90vh] overflow-y-auto">
      <div className="flex">
        {listSketchImage.length === 0 && (
          <div className="flex flex-col justify-center items-center w-full mt-10 h-[200px]">
            <FolderIcon className="w-[129px]" />
            <div className="mt-3 text-[#171717]/30 text-sm font-normal">No Data</div>
          </div>
        )}
        <div className="grid grid-cols-4 gap-[10px]">
          {listSketchImage.map((item, index) => (
            <div
              key={index}
              onClick={() => handleSelectImage(item)}
              className="cursor-pointer text-center"
            >
              <div
                className={`relative border rounded-md overflow-hidden ${
                  selectedImage === item ? "border-primary" : "border-[#171717/20]"
                }`}
              >
                <img src={item.image} alt={item.image} />
              </div>
              <div className="mt-2 flex justify-center">
                {selectedImage === item ? <CheckedSumIcon /> : <div className="h-[26px]"></div>}
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-[20px] gap-[20px] flex justify-center">
        <Button
          className="btn btn-primary btn-md w-[100px] mb-[10px]"
          onClick={handleDone}
          disabled={!selectedImage}
        >
          Done
        </Button>
        <Button className="btn btn-primary btn-md w-[100px] mb-[10px]" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </ModalUI>
  );
};

export default ModalSelectSketch;
