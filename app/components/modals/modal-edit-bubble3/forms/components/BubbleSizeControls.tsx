import SelectBox from "@/app/components/bases/SelectBox";
import React from "react";
import { BubbleDetail } from "../../Bubbles3";

interface BubbleSizeControlsProps {
  bubbleInfo?: BubbleDetail;
  onChange: (value: Partial<BubbleDetail>) => void;
  isGenerating: boolean;
}

export const BubbleSizeControls: React.FC<BubbleSizeControlsProps> = ({
  bubbleInfo,
  onChange,
  isGenerating,
}) => {
  return (
    <div className="flex">
      <div className="flex items-center gap-2">
        <div className="font-bold whitespace-nowrap">Bubble Size</div>
        <SelectBox
          options={[
            { label: "Auto", value: "auto" },
            { label: "Custom", value: "custom" },
          ]}
          defaultValue={bubbleInfo?.bubbleWidth === "auto" ? "auto" : "custom"}
          onChange={(value) => {
            if (value === "auto") {
              onChange({
                bubbleWidth: "auto",
                bubbleHeight: "auto",
              });
            } else if (bubbleInfo?.bubbleWidth === "auto" && bubbleInfo?.bubbleHeight === "auto") {
              onChange({
                bubbleWidth: undefined,
                bubbleHeight: undefined,
              });
            }
          }}
          customClassName="text-[14px] w-[63px] !h-[30px] !border-[1px]"
          disabled={isGenerating}
        />
      </div>

      <div className="flex items-center gap-2 ml-4">
        <span>W:</span>
        <input
          type="number"
          className="w-12 border rounded px-2 py-1"
          value={bubbleInfo?.bubbleWidth === "auto" ? "" : bubbleInfo?.bubbleWidth}
          onChange={(e) => {
            onChange({
              bubbleWidth: e.target.value ? Number(e.target.value) : undefined,
            });
          }}
          min={1}
          disabled={bubbleInfo?.bubbleWidth === "auto" || isGenerating}
        />
        <span>H:</span>
        <input
          type="number"
          className="w-12 border rounded px-2 py-1"
          value={bubbleInfo?.bubbleHeight === "auto" ? "" : bubbleInfo?.bubbleHeight}
          onChange={(e) => {
            onChange({
              bubbleHeight: e.target.value ? Number(e.target.value) : undefined,
            });
          }}
          min={1}
          disabled={bubbleInfo?.bubbleHeight === "auto" || isGenerating}
        />
      </div>
    </div>
  );
};
