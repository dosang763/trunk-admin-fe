import React from "react";
import { Button } from "./bases/Button";
import ModalUI from "./bases/ModalUI";

interface ModalDownImageProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (option: "image_dialogue" | "edited" | "image") => void;
  type: "jpg" | "png";
  isLoading?: boolean;
  isDownload?: boolean;
}

const ModalDownImage: React.FC<ModalDownImageProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
  isDownload = false,
}) => {
  const [option, setOption] = React.useState<"image_dialogue" | "edited" | "image">(
    "image_dialogue"
  );

  if (!isOpen) return null;

  return (
    <ModalUI isOpen={isOpen} onClose={onClose} className="w-[549px] min-h-[270px]">
      <div className="bg-white p-4 pt-0 rounded overflow-auto">
        {/* Content */}
        <div className="mb-6 flex  justify-center gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <input
              type="radio"
              id="image_dialogue"
              name="export_option"
              checked={option === "image_dialogue"}
              onChange={() => setOption("image_dialogue")}
              className="w-4 h-4"
            />
            <label htmlFor="image_dialogue" className="font-bold">
              Image + Dialogue
            </label>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="radio"
              id="edited"
              name="export_option"
              checked={option === "edited"}
              onChange={() => setOption("edited")}
              className="w-4 h-4"
            />
            <label htmlFor="edited" className="font-bold">
              Edited Image
            </label>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="radio"
              id="image"
              name="export_option"
              checked={option === "image"}
              onChange={() => setOption("image")}
              className="w-4 h-4"
            />
            <label htmlFor="image" className="font-bold">
              Image
            </label>
          </div>
        </div>

        <p className="text-center  text-black mb-6 font-semibold">
          Please select options and download
        </p>

        <div className="flex justify-center gap-3">
          <Button
            className="btn btn-primary btn-md w-[124px]"
            onClick={() => onConfirm(option)}
            disabled={isLoading || isDownload}
          >
            {isLoading ? "Loading..." : "Confirm"}
          </Button>
          <Button
            className="btn btn-secondary btn-md w-[124px]"
            onClick={onClose}
            disabled={isLoading || isDownload}
          >
            Cancel
          </Button>
        </div>
      </div>
    </ModalUI>
  );
};

export default ModalDownImage;
