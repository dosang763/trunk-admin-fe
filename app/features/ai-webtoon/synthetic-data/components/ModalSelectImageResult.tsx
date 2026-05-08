import { Button } from "@/app/components/bases/Button";
import ModalUI from "@/app/components/bases/ModalUI";
import classNames from "classnames";
import React, { useCallback, useEffect } from "react";
import { ResultImage } from "../types/SyntheticDataTypes";
import CheckImageIcon from "@/app/components/icons/CheckImageIcon";

interface ModalSelectImageResultProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (imageUrl: number) => void;
  data: ResultImage[];
  isShowPrompt?: boolean;
}

const ModalSelectImageResult: React.FC<ModalSelectImageResultProps> = ({
  isOpen,
  onClose,
  onSave,
  data,
  isShowPrompt = true,
}) => {
  const [selectImageId, setSelectImageId] = React.useState<number | null>(null);

  useEffect(() => {
    setSelectImageId(null);
  }, [isOpen]);

  const handleClose = useCallback(() => {
    onClose();
  }, [onClose]);

  const handleSave = useCallback(() => {
    if (selectImageId) {
      onSave(selectImageId);
      handleClose();
    }
  }, [selectImageId, data, onSave]);

  if (!isOpen) return null;

  return (
    <ModalUI isOpen={isOpen} onClose={handleClose} className="w-[1000px]">
      <div className="flex flex-col justify-center items-center m-auto">
        <div className="h-[calc(100vh-400px)] overflow-auto mt-10 w-full">
          <div className="grid grid-cols-3 gap-[20px]">
            {data.map((image, index) => {
              const isSelected = selectImageId === image.id;

              return (
                <div
                  className={classNames("image-select relative cursor-pointer ")}
                  key={image.createdAt + "-" + image.id + image.image + "-" + index}
                  onClick={() => setSelectImageId(selectImageId !== image.id ? image.id : null)}
                >
                  <div
                    className={classNames(
                      "border-2 rounded p-1 transition-colors",
                      isSelected
                        ? "border-primary shadow-md"
                        : "border-transparent hover:border-gray-300"
                    )}
                  >
                    <img src={image.image} alt="" className="w-full object-cover rounded" />
                  </div>
                  <div className="h-6 flex justify-center mt-1">
                    {isSelected && <CheckImageIcon />}
                  </div>
                  {image.prompt && isShowPrompt && (
                    <div className="mt-2">
                      <label className="block text-[16px] font-bold mt-[11px]">Prompt:</label>
                      <div
                        className="p-3 border rounded-md w-full mt-[10px] border-[#D9D9D9] overflow-hidden resize-none min-h-[100px]"
                        dangerouslySetInnerHTML={{
                          __html: image.prompt.replace(/\n/g, "<br/>"),
                        }}
                      ></div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex gap-4 mt-4">
          <Button
            className="btn btn-primary px-4 py-2 rounded-lg w-[124px]"
            onClick={handleSave}
            disabled={!selectImageId}
          >
            Done
          </Button>
          <Button
            className="btn btn-secondary px-4 py-2 rounded-lg w-[124px]"
            onClick={handleClose}
          >
            Cancel
          </Button>
        </div>
      </div>
    </ModalUI>
  );
};

export default ModalSelectImageResult;
