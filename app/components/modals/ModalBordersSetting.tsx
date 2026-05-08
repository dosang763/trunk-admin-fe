import { IBorderConfig } from "@/app/API/AIChapterService3.type";
import { EAiWebtoonStory3BorderType } from "@/app/constants/enumBE";
import React, { useCallback, useEffect, useState } from "react";
import { Button } from "../bases/Button";
import ModalUI from "../bases/ModalUI";
import { BorderSelector } from "../BorderSelector";

interface ModalBordersSettingProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (params: IBorderConfig) => void;
  borderConfig: IBorderConfig | null;
}

const ModalBordersSetting: React.FC<ModalBordersSettingProps> = ({
  isOpen,
  onClose,
  onConfirm,
  borderConfig,
}) => {
  const [selectedBorder, setSelectedBorder] = useState<EAiWebtoonStory3BorderType>(
    EAiWebtoonStory3BorderType.FULL
  );
  const [color, setColor] = useState("");
  const [numberOfImages, setNumberOfImages] = useState<string | number>(2);
  const handleChangeColorPick = useCallback((ev: React.ChangeEvent<HTMLInputElement>) => {
    const color = ev.target.value;
    setColor(color);
  }, []);

  useEffect(() => {
    setSelectedBorder(borderConfig?.borderType as EAiWebtoonStory3BorderType);
    setColor(borderConfig?.borderColor ?? "");
    setNumberOfImages(borderConfig?.borderWeight ?? "");
  }, [isOpen, borderConfig]);

  if (!isOpen) return null;

  return (
    <ModalUI
      title="Borders Setting"
      isOpen={isOpen}
      onClose={onClose}
      className="w-[549px]"
      titleClass="text-center w-full"
    >
      <div className="bg-white p-4 rounded overflow-auto pt-10">
        {/* Content */}
        <div className="mb-10 flex flex-col justify-center gap-4">
          <div className="flex gap-2 items-center">
            <div className="font-bold min-w-[100px]">Borders</div>
            <BorderSelector
              selected={selectedBorder}
              onChange={(type) => setSelectedBorder(type)}
            />
          </div>
          <div className="flex gap-2 items-center">
            <div className="font-bold min-w-[100px]">Borders Color</div>
            <input type="color" value={color} onChange={handleChangeColorPick} />
          </div>
          <div className="flex gap-2 items-center">
            <div className="font-bold min-w-[100px]">Borders Weight</div>
            <input
              type="text"
              value={numberOfImages}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, "");
                if (value === "") {
                  setNumberOfImages("");
                  return;
                }

                const newNumber = parseInt(value, 10);
                if (!isNaN(newNumber) && newNumber >= 1 && newNumber <= 100) {
                  setNumberOfImages(newNumber);
                }
              }}
              className="input-md input-border w-[80px] !border-[1px] mr-[5px] h-10 text-left rounded-xl font-input outline-none text-[#171717]/90"
            />
            <div className="font-bold">Pixels</div>
          </div>
        </div>

        <div className="flex justify-center gap-3">
          <Button
            className="btn btn-primary btn-md w-[124px]"
            onClick={() => {
              onConfirm({
                borderType: selectedBorder,
                borderColor: color,
                borderWeight: Number(numberOfImages ?? 0),
              });
              onClose();
            }}
          >
            Save
          </Button>
          <Button className="btn btn-secondary btn-md w-[124px]" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </ModalUI>
  );
};

export default ModalBordersSetting;
