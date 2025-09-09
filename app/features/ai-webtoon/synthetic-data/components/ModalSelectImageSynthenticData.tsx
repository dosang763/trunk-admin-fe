import { Button } from "@/app/components/bases/Button";
import ModalUI from "@/app/components/bases/ModalUI";
import SelectBox from "@/app/components/bases/SelectBox";
import FolderIcon from "@/app/components/icons/FolderIcon";
import LoadingIcon from "@/app/components/icons/LoadingIcon";
import {
  AiWebtoonSyntheticDataType,
  EPrepareCharacterGeneratedColumnFilter,
} from "@/app/constants/enumBE";
import { resizeTextareaByContent } from "@/app/utils/utils";
import React, { useCallback, useEffect, useRef, useState } from "react";
import { SyntheticDataPageService } from "../services/SyntheticDataPageService";
import { IDataResultImage } from "../types/SyntheticDataTypes";

interface NewCharacterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (characterName: string) => void;
}

const ModalSelectImageSynthenticData: React.FC<NewCharacterModalProps> = ({
  isOpen,
  onClose,
  onSave,
}) => {
  const [storyName, setStoryName] = useState("");
  const storyNameRef = useRef<HTMLTextAreaElement>(null);
  const [data, setData] = useState<IDataResultImage[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [featureSelected, setFeatureSelected] = useState<
    EPrepareCharacterGeneratedColumnFilter | AiWebtoonSyntheticDataType
  >(AiWebtoonSyntheticDataType.QwenImageEditImages);

  const featuresOptions = [
    {
      value: EPrepareCharacterGeneratedColumnFilter.COLLECTION_IMAGES,
      label: "Create character - new",
    },
    { value: EPrepareCharacterGeneratedColumnFilter.CUT_IMAGES, label: "Create character - cut" },
    { value: EPrepareCharacterGeneratedColumnFilter.EDIT_IMAGES, label: "Create character - edit" },
    { value: AiWebtoonSyntheticDataType.QwenImageEditImages, label: "Qwen edit images" },
    { value: AiWebtoonSyntheticDataType.FluxContextImages, label: "Flux kontext images" },
  ];
  const storiesOptions = [
    { value: "", label: "Qwen edit images" },
    { value: "", label: "Flux kontext images" },
  ];
  const fetchListSyntheticData = useCallback(
    async (showLoading: boolean) => {
      try {
        if (showLoading) setLoading(true);
        if (
          featureSelected === AiWebtoonSyntheticDataType.QwenImageEditImages ||
          featureSelected === AiWebtoonSyntheticDataType.FluxContextImages
        ) {
          const { data } = await SyntheticDataPageService.getSyntheticDataResultImages({
            limit: 10,
            page: 1,
            type: featureSelected,
          });

          setData(data.data.data);
        } else {
          setData([]);
        }
      } catch (error) {
        console.error("Error fetching synthetic data:", error);
      } finally {
        if (showLoading) setLoading(false);
      }
    },
    [featureSelected]
  );

  useEffect(() => {
    fetchListSyntheticData(true);
  }, [featureSelected, fetchListSyntheticData]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(storyName);
    setStoryName("");
  };

  const handleClose = () => {
    setStoryName("");
    onClose();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setStoryName(e.target.value);
    if (storyNameRef.current) {
      resizeTextareaByContent(storyNameRef.current);
    }
  };

  return (
    <ModalUI isOpen={isOpen} onClose={handleClose} className="w-[1000px]">
      <div className="flex flex-col justify-center items-center m-auto">
        <div className="flex w-full gap-4">
          {/* Feature Dropdown */}
          <div className="flex gap-2 items-center">
            <label className="block text-[16px] font-bold">Select feature:</label>
            <SelectBox
              options={featuresOptions}
              defaultValue={featureSelected}
              onChange={(value) => setFeatureSelected(value.toString() as any)}
              customClassName="!w-[240px] !border-[1px]"
              placeholder="Select feature"
            />
          </div>

          {/* Character Dropdown */}
          <div className="flex gap-2 items-center">
            <label className="block text-[16px] font-bold">Select character:</label>
            <SelectBox
              options={storiesOptions}
              defaultValue={""}
              onChange={() => console.log("11111111111")}
              customClassName="!w-[240px] !border-[1px]"
              placeholder="Select story"
            />
          </div>
        </div>

        <div className="h-[calc(100vh-300px)] overflow-auto mt-10 w-full">
          {loading ? (
            <div className="absolute top-0 left-0 bottom-0 right-0 flex items-center justify-center">
              <LoadingIcon className="!w-[42px] !h-[42px] fill-icon-dark animate-spin" />
            </div>
          ) : data.length > 0 ? (
            <div className="grid grid-cols-3 gap-[20px]">
              {data.map((image, index) => (
                <div className="image-select relative" key={image.id}>
                  <img src={image.image} alt="" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col justify-center items-center w-full mt-10 mb-10">
              <FolderIcon className="w-[129px]" />
              <div className="mt-3 text-[#171717]/30 text-sm font-normal">No Data</div>
            </div>
          )}
        </div>
        <div className="flex gap-4 mt-4">
          <Button
            className="btn btn-primary px-4 py-2 rounded-lg w-[124px]"
            onClick={handleSave}
            disabled={!storyName}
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

export default ModalSelectImageSynthenticData;
