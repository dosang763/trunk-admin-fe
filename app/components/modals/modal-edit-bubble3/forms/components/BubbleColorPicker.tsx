import { Button } from "@/app/components/bases/Button";
import ColorPickerIcon from "@/app/components/icons/ColorPickerIcon";
import classNames from "classnames";
import React from "react";
import { SketchPicker } from "react-color";

interface BubbleColorPickerProps {
  colorPickerVisible: boolean;
  setColorPickerVisible: (visible: boolean) => void;
  backgroundColor?: string;
  borderdColor?: string;
  activeTab: "fill" | "stroke";
  setActiveTab: (tab: "fill" | "stroke") => void;
  handleColorChange: (color: any) => void;
  handleStrokeColorChange: (color: any) => void;
  colorPickerRef: React.RefObject<HTMLDivElement>;
  buttonRef: React.RefObject<HTMLButtonElement>;
}

export const BubbleColorPicker: React.FC<BubbleColorPickerProps> = ({
  colorPickerVisible,
  setColorPickerVisible,
  backgroundColor,
  borderdColor,
  activeTab,
  setActiveTab,
  handleColorChange,
  handleStrokeColorChange,
  colorPickerRef,
  buttonRef,
}) => {
  return (
    <div className="flex flex-row gap-2 relative">
      <div className="font-bold">Bubble Color</div>
      <Button onClick={() => setColorPickerVisible(!colorPickerVisible)} ref={buttonRef}>
        <ColorPickerIcon />
      </Button>
      {colorPickerVisible && (
        <div
          style={{ position: "absolute", zIndex: 10, top: "30px" }}
          className="flex flex-col gap-2 bg-white p-2 rounded-lg border border-gray-200"
          ref={colorPickerRef}
        >
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab("fill")}
              className={classNames(
                "px-4",
                activeTab === "fill" ? "border-b-2 border-b-[#0F69E1]" : ""
              )}
            >
              Fill
            </button>
            <button
              onClick={() => setActiveTab("stroke")}
              className={classNames(
                "px-4",
                activeTab === "stroke" ? "border-b-2 border-b-[#0F69E1]" : ""
              )}
            >
              Stroke
            </button>
          </div>

          {activeTab === "fill" ? (
            <SketchPicker
              color={backgroundColor}
              onChange={handleColorChange}
              disableAlpha={false}
              styles={{
                default: {
                  picker: {
                    boxShadow: "none",
                  },
                },
              }}
            />
          ) : (
            <SketchPicker
              color={borderdColor}
              styles={{
                default: {
                  picker: {
                    boxShadow: "none",
                  },
                },
              }}
              onChange={handleStrokeColorChange}
              disableAlpha={false}
            />
          )}
        </div>
      )}
    </div>
  );
};
