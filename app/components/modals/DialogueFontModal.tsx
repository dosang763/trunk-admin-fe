import useOutsideClick from "@/app/hooks/useOutsideClick";
import classNames from "classnames";
import React, { useEffect, useRef, useState } from "react";
import { ColorResult } from "react-color";
import { FONT_FAMILY, FONTS } from "../../constants/font";
import { Button } from "../bases/Button";
import ModalUI from "../bases/ModalUI";
import SelectBox from "../bases/SelectBox";
import ColorPickerIcon from "../icons/ColorPickerIcon";
import { FontSettings } from "../ListChapById3";
import { fontSizes, getFontStyles } from "@/app/utils/utils";
import { useLetteringManagerPage } from "@/app/features/ai-webtoon/lettering/hooks/useLetteringManagerPage";
import ColorPickerWithTabs from "../ColorPickerWithTabs";

interface DialogueFontModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (settings: FontSettings) => void;
  initialSettings: FontSettings;
}

const DialogueFontModal: React.FC<DialogueFontModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialSettings,
}) => {
  const { languages } = useLetteringManagerPage();
  const colorPickerRef = useRef<HTMLDivElement>(null);
  const rfColorInput = useRef<HTMLInputElement>(null);
  const [settings, setSettings] = useState<FontSettings>(initialSettings);
  const [colorPickerVisible, setColorPickerVisible] = useState(false);
  const [activeTab, setActiveTab] = useState<"fill" | "stroke">("fill");
  const [pickerPosition, setPickerPosition] = useState({ top: 0, left: 0 });
  const colorButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    setSettings(initialSettings);
  }, [isOpen, initialSettings]);

  const updateSettings = <K extends keyof FontSettings>(key: K, value: FontSettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    onSave(settings);
  };

  const handleChangeColorPick = (ev: React.ChangeEvent<HTMLInputElement>) => {
    updateSettings("dialogueColor", ev.target.value);
  };

  const handleChangeFillColor = (color: ColorResult) => {
    const rgba = `rgba(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}, ${color.rgb.a})`;
    updateSettings("bubbleFillColor", rgba);
  };

  const handleChangeStrokeColor = (color: ColorResult) => {
    const rgba = `rgba(${color.rgb.r}, ${color.rgb.g}, ${color.rgb.b}, ${color.rgb.a})`;
    updateSettings("bubbleStrokeColor", rgba);
  };

  const handleChangeFontFamily = (value: string) => {
    setSettings((prev) => ({
      ...prev,
      fontFamily: value,
      fontWeight: Object.prototype.hasOwnProperty.call(
        FONT_FAMILY?.[value as keyof typeof FONT_FAMILY] ?? {},
        "regular"
      )
        ? "regular"
        : "medium",
    }));
  };

  const toggleItalic = () => {
    updateSettings(
      "dialogueFontStyle",
      settings.dialogueFontStyle === "italic" ? "normal" : "italic"
    );
  };

  useOutsideClick({
    ref: [colorPickerRef, rfColorInput],
    handler: () => setColorPickerVisible(false),
  });

  const handleToggleColorPicker = () => {
    if (colorButtonRef.current) {
      const rect = colorButtonRef.current.getBoundingClientRect();
      setPickerPosition({ top: rect.bottom + 4, left: rect.left }); // +4 to add a small spacing
    }
    setColorPickerVisible((prev) => !prev);
  };

  return (
    <ModalUI isOpen={isOpen} onClose={onClose} className="w-[679px] overflow-auto">
      <div className="overflow-auto">
        <div className="m-auto w-[350px] flex flex-col">
          {/* Language */}
          <div className="flex flex-row items-center gap-2 mb-[15px] mt-[20px]">
            <div className="whitespace-nowrap font-bold min-w-[105px]">SFX Language:</div>
            <SelectBox
              defaultValue={settings.aiLetteringLanguageId}
              onChange={(val) => updateSettings("aiLetteringLanguageId", Number(val))}
              options={languages.map((item) => ({ label: item.title, value: item.id }))}
              customClassName="!h-[30px] !border-[1px]"
              optionsClass="!max-h-[200px] overflow-y-auto"
            />
          </div>

          {/* Font family */}
          <div className="flex flex-row items-center gap-2 mb-[15px]">
            <div className="whitespace-nowrap font-bold min-w-[105px]">Font family:</div>
            <SelectBox
              defaultValue={settings.fontFamily}
              onChange={(value) => handleChangeFontFamily(value.toString())}
              options={FONTS}
              customClassName="w-[300px] !h-[30px] !border-[1px]"
              optionsClass="!max-h-[150px] overflow-y-auto"
            />
          </div>

          {/* Font style */}
          <div className="flex flex-row items-center gap-2 mb-[15px]">
            <div className="whitespace-nowrap font-bold min-w-[105px]">Font style:</div>
            <SelectBox
              defaultValue={settings.fontWeight.toString()}
              onChange={(val) => updateSettings("fontWeight", val.toString())}
              options={getFontStyles(settings.fontFamily)}
              customClassName="w-[300px] !h-[30px] !border-[1px]"
              optionsClass="!max-h-[200px] overflow-auto"
            />
          </div>

          {/* Font size */}
          <div className="flex flex-row items-center gap-2 mb-[15px]">
            <div className="whitespace-nowrap font-bold min-w-[105px]">Font size:</div>
            <SelectBox
              defaultValue={settings.fontSize.toString()}
              onChange={(val) => updateSettings("fontSize", Number(val))}
              options={fontSizes}
              customClassName="!w-[70px] !h-[30px] relative !border-[1px]"
              optionsClass="!max-h-[100px] overflow-auto"
              isShowInputNumber
            />
          </div>

          {/* Dialogue text & color */}
          <div className="flex flex-row items-center gap-2 mb-[15px]">
            <div className="whitespace-nowrap font-bold min-w-[105px]">Dialogue Text:</div>
            <div
              onClick={toggleItalic}
              className={classNames(
                "cursor-pointer w-[24px] flex items-center justify-center italic text-[14px] border rounded-[4px] font-serif select-none",
                settings.dialogueFontStyle === "italic"
                  ? "text-white bg-gray-500"
                  : "text-gray-500 bg-gray-200"
              )}
            >
              I
            </div>
            <input
              type="color"
              ref={rfColorInput}
              value={settings.dialogueColor}
              onChange={handleChangeColorPick}
            />
          </div>

          {/* Bubble color */}
          {settings.bubbleFillColor && settings.bubbleStrokeColor && (
            <div className="flex flex-row items-center gap-2 mb-[15px] relative">
              <div className="whitespace-nowrap font-bold min-w-[105px]">Bubble Color:</div>
              <Button ref={colorButtonRef} onClick={handleToggleColorPicker}>
                <ColorPickerIcon />
              </Button>
              {colorPickerVisible && (
                <div
                  style={{
                    position: "fixed",
                    zIndex: 10,
                    top: pickerPosition.top,
                    left: pickerPosition.left,
                    transform: "translate(0, calc(-100% - 30px))",
                  }}
                  ref={colorPickerRef}
                >
                  <ColorPickerWithTabs
                    fillColor={settings.bubbleFillColor}
                    strokeColor={settings.bubbleStrokeColor}
                    onChangeFill={handleChangeFillColor}
                    onChangeStroke={handleChangeStrokeColor}
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Buttons */}
        <div className="flex justify-center gap-4 mt-[50px]">
          <Button className="btn btn-primary px-6 py-2 rounded-lg" onClick={handleSave}>
            Save
          </Button>
          <Button className="btn btn-secondary px-6 py-2 rounded-lg" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </ModalUI>
  );
};

export default DialogueFontModal;
