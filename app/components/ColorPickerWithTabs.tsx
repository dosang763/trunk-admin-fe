import classNames from "classnames";
import { ColorResult, SketchPicker } from "react-color";
import { stylesColorPicker } from "../utils/utils";

const ColorPickerWithTabs = ({
  fillColor,
  strokeColor,
  onChangeFill,
  onChangeStroke,
  activeTab,
  setActiveTab,
}: {
  fillColor: string;
  strokeColor: string;
  onChangeFill: (c: ColorResult) => void;
  onChangeStroke: (c: ColorResult) => void;
  activeTab: "fill" | "stroke";
  setActiveTab: (tab: "fill" | "stroke") => void;
}) => {
  return (
    <div className="flex flex-col gap-2 bg-white p-2 rounded-lg border border-gray-200">
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab("fill")}
          className={classNames("px-4", activeTab === "fill" && "border-b-2 border-b-[#0F69E1]")}
        >
          Fill
        </button>
        <button
          onClick={() => setActiveTab("stroke")}
          className={classNames("px-4", activeTab === "stroke" && "border-b-2 border-b-[#0F69E1]")}
        >
          Stroke
        </button>
      </div>

      {activeTab === "fill" ? (
        <SketchPicker
          color={fillColor}
          onChange={onChangeFill}
          disableAlpha={false}
          styles={stylesColorPicker}
        />
      ) : (
        <SketchPicker
          color={strokeColor}
          onChange={onChangeStroke}
          disableAlpha={false}
          styles={stylesColorPicker}
        />
      )}
    </div>
  );
};

export default ColorPickerWithTabs;
