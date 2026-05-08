import React from "react";
import { Button } from "./bases/Button";
import ModalUI from "./bases/ModalUI";

interface DetailCharacterModalProps {
  image: string;
  isOpen: boolean;
  onClose: () => void;
  idCharacter?: number;
  type?: string;
  showDetailLink?: boolean;
  imageWidth?: number;
  imageHeight?: number;
}

const DetailCharacterModal: React.FC<DetailCharacterModalProps> = ({
  image,
  isOpen,
  onClose,
  idCharacter,
  type,
  showDetailLink = true,
}) => {
  if (!isOpen) return null;

  const handleDetailClick = () => {
    // Open in new tab
    window.open(`/ai-management/training-${type}/character/${idCharacter}/training`, "_blank");
  };

  return (
    <ModalUI
      isOpen={isOpen}
      onClose={onClose}
      className={"w-[700px] max-h-[800px] !overflow-y-auto"}
    >
      <div className="flex flex-col items-center justify-center">
        <img src={image} />
        <div className="flex justify-center">
          {showDetailLink && (
            <Button
              onClick={handleDetailClick}
              className="btn btn-primary btn-md h-[40px] mt-4 w-[100px] font-bold text-center"
            >
              Details
            </Button>
          )}
        </div>
      </div>
    </ModalUI>
  );
};

export default DetailCharacterModal;
