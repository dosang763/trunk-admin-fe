import React from "react";
import { ChromePicker } from "react-color";

interface TextColorPickerProps {
  textColorPickerVisible: boolean;
  color?: string;
  setColor: (color: string) => void;
  handleChangeColorPick: (color: string) => void;
  textColorPickerRef: React.RefObject<HTMLDivElement>;
  setTextColorPickerVisible: (visible: boolean) => void;
}

export const TextColorPicker: React.FC<TextColorPickerProps> = ({
  textColorPickerVisible,
  color,
  setColor,
  handleChangeColorPick,
  textColorPickerRef,
  setTextColorPickerVisible,
}) => {
  return (
    <div
      className="relative cursor-pointer w-[50px] h-[27px] border-4 border-gray-300"
      ref={textColorPickerRef}
      style={{ backgroundColor: color }}
      onClick={() => {
        setTextColorPickerVisible(true);
      }}
    >
      {textColorPickerVisible && (
        <ChromePicker
          className="absolute bottom-[calc(100%+10px)] left-[0px] z-10"
          color={color}
          disableAlpha={true}
          onChange={(color) => setColor(color.hex)}
          onChangeComplete={(color) => {
            handleChangeColorPick(color.hex);
          }}
        />
      )}
    </div>
  );
};
