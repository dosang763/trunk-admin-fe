import { Button } from "@/app/components/bases/Button";
import SelectBox from "@/app/components/bases/SelectBox";
import { useAppDispatch } from "@/app/hooks/common";
import React, { useEffect, useState } from "react";
import { IImageState } from "../EditArea";
import { TEditType } from "../ModalEditBubble";

interface FormEditProps {
  selectedEditType: TEditType;
  undoStack: IImageState[];
  redoStack: IImageState[];
  setSelectedEditType: React.Dispatch<React.SetStateAction<TEditType>>;
  undo: () => void;
  redo: () => void;
  cropImage: () => void;
  imageWidth?: number;
  imageHeight?: number;
  setEditState: React.Dispatch<React.SetStateAction<IImageState | undefined>>;
  editState: IImageState;
}

const FormEdit: React.FC<FormEditProps> = ({
  selectedEditType,
  undoStack,
  redoStack,
  setSelectedEditType,
  undo,
  redo,
  cropImage,
  imageWidth,
  imageHeight,
  setEditState,
  editState,
}) => {
  const dispatch = useAppDispatch();

  const [tempImageWidth, setTempImageWidth] = useState<string>(
    editState?.frameWidth?.toString() ?? imageWidth?.toString() ?? "688"
  );
  const [tempImageHeight, setTempImageHeight] = useState<string>(
    editState?.frameHeight?.toString() ?? imageHeight?.toString() ?? "720"
  );
  const editOptions = [
    { value: "resize", label: "Resize - Location - Rotate" },
    { value: "crop", label: "Crop" },
  ];
  const roundToNearestEightAndValidate = (num: number, max: number, min: number): number => {
    if (num <= 0) return 8; // If 0 or negative, return minimum valid value
    const rounded = Math.round(num / 8) * 8;
    return Math.min(max, Math.max(min, rounded));
  };
  const handleWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    if (value === "") {
      setTempImageWidth("");
      return;
    }

    if (!/^\d+$/.test(value)) {
      return;
    }

    setTempImageWidth(value);
  };

  const handleHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    if (value === "") {
      setTempImageHeight("");
      return;
    }

    if (!/^\d+$/.test(value)) {
      return;
    }

    setTempImageHeight(value);
  };
  const handleWidthBlur = () => {
    if (tempImageWidth === "") {
      return;
    }

    const numValue = parseInt(tempImageWidth, 10);
    const minWidth = imageWidth || 8;
    const roundedValue = roundToNearestEightAndValidate(numValue, 688, minWidth);

    if (numValue < minWidth) {
      setTempImageWidth(imageWidth?.toString() || "688");
      setEditState((prev) => ({
        ...prev!,
        frameWidth: minWidth,
      }));
    } else {
      setTempImageWidth(roundedValue.toString());
      setEditState((prev) => ({
        ...prev!,
        frameWidth: roundedValue,
      }));
    }
  };
  const handleHeightBlur = () => {
    if (tempImageHeight === "") {
      return;
    }

    const numValue = parseInt(tempImageHeight, 10);
    const minHeight = Math.max(imageHeight || 200, 200);
    const roundedValue = roundToNearestEightAndValidate(numValue, Infinity, minHeight);

    if (numValue < minHeight) {
      setTempImageHeight(imageHeight?.toString() || "720");
      setEditState((prev) => ({
        ...prev!,
        frameHeight: imageHeight,
      }));
    } else {
      setTempImageHeight(roundedValue.toString());
      setEditState((prev) => ({
        ...prev!,
        frameHeight: roundedValue,
      }));
    }
  };
  useEffect(() => {
    setTempImageHeight(editState?.frameHeight?.toString() ?? imageHeight?.toString() ?? "720");
    setTempImageWidth(editState?.frameWidth?.toString() ?? imageWidth?.toString() ?? "688");
  }, [imageHeight, imageWidth, editState]);

  return (
    <div>
      <div className="flex gap-10">
        <div className="">
          <SelectBox
            defaultValue={selectedEditType}
            options={editOptions}
            onChange={(value) => setSelectedEditType(value as TEditType)}
            customClassName="text-[14px] !w-[220px] !border-[1px]"
          />
        </div>
        {selectedEditType === "crop" && (
          <Button onClick={cropImage} className="ml-4">
            Crop
          </Button>
        )}
      </div>

      <div className="flex gap-1 mt-4">
        <Button disabled={!undoStack.length} className="cursor-pointer" onClick={undo}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="33"
            height="21"
            viewBox="0 0 33 21"
            fill="none"
          >
            <rect width="33" height="21" rx="4" fill="black" />
            <path
              d="M17 4C15.9492 3.99888 14.9086 4.20527 13.9378 4.60735C12.9671 5.00942 12.0852 5.59926 11.343 6.343L9 4V10H15L12.757 7.757C13.3254 7.18888 14.0021 6.74073 14.7471 6.43916C15.492 6.13759 16.2899 5.98874 17.0934 6.00144C17.897 6.01415 18.6898 6.18814 19.4248 6.51311C20.1598 6.83808 20.8221 7.3074 21.3722 7.8932C21.9224 8.47901 22.3492 9.16937 22.6275 9.92331C22.9057 10.6773 23.0297 11.4794 22.992 12.2822C22.9543 13.0849 22.7557 13.8719 22.408 14.5965C22.0603 15.321 21.5706 15.9683 20.968 16.5L22.291 18C23.5097 16.9252 24.3722 15.5048 24.7638 13.9277C25.1553 12.3507 25.0574 10.6918 24.4829 9.17181C23.9084 7.65181 22.8848 6.34278 21.548 5.4189C20.2113 4.49503 18.6249 4.00011 17 4Z"
              fill="white"
            />
          </svg>
        </Button>
        <Button disabled={!redoStack.length} className="cursor-pointer" onClick={redo}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="33"
            height="21"
            viewBox="0 0 33 21"
            fill="none"
          >
            <rect width="33" height="21" rx="4" transform="matrix(-1 0 0 1 33 0)" fill="black" />
            <path
              d="M16 4C17.0508 3.99888 18.0914 4.20527 19.0622 4.60735C20.0329 5.00942 20.9148 5.59926 21.657 6.343L24 4V10H18L20.243 7.757C19.6746 7.18888 18.9979 6.74073 18.2529 6.43916C17.508 6.13759 16.7101 5.98874 15.9066 6.00144C15.103 6.01415 14.3102 6.18814 13.5752 6.51311C12.8402 6.83808 12.1779 7.3074 11.6278 7.8932C11.0776 8.47901 10.6508 9.16937 10.3725 9.92331C10.0943 10.6773 9.97031 11.4794 10.008 12.2822C10.0457 13.0849 10.2443 13.8719 10.592 14.5965C10.9397 15.321 11.4294 15.9683 12.032 16.5L10.709 18C9.4903 16.9252 8.62779 15.5048 8.23624 13.9277C7.84468 12.3507 7.94265 10.6918 8.5171 9.17181C9.09155 7.65181 10.1152 6.34278 11.452 5.4189C12.7887 4.49503 14.3751 4.00011 16 4Z"
              fill="white"
            />
          </svg>
        </Button>
      </div>
    </div>
  );
};

export default FormEdit;
