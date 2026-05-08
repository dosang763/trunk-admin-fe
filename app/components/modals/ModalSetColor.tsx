import React, { useEffect } from "react";
import ModalUI from "../bases/ModalUI";
import { Button } from "../bases/Button";

interface ModalSetColorProps {
  isOpen: boolean;
  color: string;
  onClose: () => void;
  onConfirm: (option: string) => void;
}

const ModalSetColor: React.FC<ModalSetColorProps> = ({ isOpen, color, onClose, onConfirm }) => {
  const [option, setOption] = React.useState<string>("#FFFFFF");

  useEffect(() => {
    setOption(color.toUpperCase());
  }, [color]);

  if (!isOpen) return null;

  return (
    <ModalUI
      title="BG Color Set"
      isOpen={isOpen}
      onClose={onClose}
      className="w-[549px] h-[270px]"
      titleClass="text-center w-full"
    >
      <div className="bg-white p-4 rounded overflow-auto pt-10">
        {/* Content */}
        <div className="mb-10 flex  justify-center gap-4">
          <div className="flex items-center gap-3">
            <input
              type="radio"
              id="image_dialogue"
              name="export_option"
              checked={option === "#FFFFFF"}
              onChange={() => setOption("#FFFFFF")}
              className="w-4 h-4"
            />
            <label htmlFor="image_dialogue" className="font-bold">
              {`White (#FFFFFF)`}
            </label>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="radio"
              id="image"
              name="export_option"
              checked={option === "#000000"}
              onChange={() => setOption("#000000")}
              className="w-4 h-4"
            />
            <label htmlFor="image" className="font-bold">
              {`Black (#000000)`}
            </label>
          </div>
        </div>

        <div className="flex justify-center gap-3">
          <Button
            className="btn btn-primary btn-md w-[124px]"
            onClick={() => {
              onConfirm(option);
              onClose();
            }}
          >
            Confirm
          </Button>
          <Button className="btn btn-secondary btn-md w-[124px]" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </ModalUI>
  );
};

export default ModalSetColor;
