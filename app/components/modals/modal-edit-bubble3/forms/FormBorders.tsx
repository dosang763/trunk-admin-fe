import { BorderSelector } from "@/app/components/BorderSelector";
import { EAiWebtoonStory3BorderType } from "@/app/constants/enumBE";
import { debounce } from "lodash";
import React, { useCallback, useEffect, useRef } from "react";
import { IImageState } from "../EditArea";

interface FormBordersProps {
  editState: IImageState;
  setEditState: React.Dispatch<React.SetStateAction<IImageState | undefined>>;
}

export const FormBorders: React.FC<FormBordersProps> = ({ editState, setEditState }) => {
  const debouncedSetBorderColor = useRef(
    debounce((color: string) => {
      setEditState((prev) => (prev ? { ...prev, borderColor: color } : prev));
    }, 100)
  ).current;

  useEffect(() => {
    return () => {
      debouncedSetBorderColor.cancel();
    };
  }, [debouncedSetBorderColor]);

  const handleChangeColorPick = useCallback(
    (ev: React.ChangeEvent<HTMLInputElement>) => {
      const color = ev.target.value;
      debouncedSetBorderColor(color);
    },
    [debouncedSetBorderColor]
  );

  return (
    <div className="mb-10 flex flex-col justify-center gap-4">
      <div className="flex gap-2 items-center">
        <div className="font-bold min-w-[100px]">Borders</div>
        <BorderSelector
          selected={(editState.borderType as EAiWebtoonStory3BorderType) || null}
          onChange={(type) =>
            setEditState((prev) => {
              if (!prev) return prev;
              return {
                ...prev,
                borderType: type,
              };
            })
          }
        />
      </div>
      <div className="flex gap-2 items-center">
        <div className="font-bold min-w-[100px]">Borders Color</div>
        <input type="color" value={editState.borderColor} onChange={handleChangeColorPick} />
      </div>
      <div className="flex gap-2 items-center">
        <div className="font-bold min-w-[100px]">Borders Weight</div>
        <input
          type="text"
          value={editState.borderWeight}
          onChange={(e) => {
            const value = e.target.value.replace(/\D/g, "");
            if (value === "") {
              setEditState((prev) => {
                if (!prev) return prev;
                return {
                  ...prev,
                  borderWeight: 0,
                };
              });
              return;
            }

            const newNumber = parseInt(value, 10);
            if (!isNaN(newNumber) && newNumber >= 1 && newNumber <= 100) {
              setEditState((prev) => {
                if (!prev) return prev;
                return {
                  ...prev,
                  borderWeight: newNumber,
                };
              });
            }
          }}
          className="input-md input-border w-[80px] !border-[1px] mr-[5px] h-10 text-left rounded-xl font-input outline-none text-[#171717]/90"
        />
        <div className="font-bold">Pixels</div>
      </div>
    </div>
  );
};
