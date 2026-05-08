import React, { useState } from "react";
import ModalUI from "../../bases/ModalUI";
import { ImageBackground } from "../../../API/AIChapterService3.type";
import FolderIcon from "../../icons/FolderIcon";
import CheckedSumIcon from "../../icons/CheckedSumICon";
import { Button } from "../../bases/Button";
import { AIChapterService3 } from "../../../API/AIChapterService3";

interface ModalSelectBGProps {
    isOpen: boolean;
    onClose: () => void;
    listBG: ImageBackground[];
    onImageSelect: (bg: string) => void;
}

const ModalSelectBG: React.FC<ModalSelectBGProps> = ({
    isOpen,
    onClose,
    listBG,
    onImageSelect,
}) => {
    const [selectedImage, setSelectedImage] = useState<ImageBackground | null>(null);

    const handleImageClick = (image: ImageBackground) => {
        setSelectedImage(image);
    };

    const handleDoneClick = async () => {
        if (selectedImage) {
            onImageSelect(selectedImage.image ?? selectedImage.url);
            onClose();
        }
    };

    if (!isOpen) return null;
    return (
        <ModalUI
            isOpen={isOpen}
            onClose={onClose}
            className="w-[1220px] max-h-[90vh] overflow-y-auto"
        >
            {listBG.length === 0 && (
                <div className="w-full h-[400px] flex items-center justify-center">
                    <div className="flex flex-col justify-center items-center w-full mt-10">
                        <FolderIcon className="w-[129px]" />
                        <div className="mt-3 text-[#171717]/30 text-sm font-normal">No Data</div>
                    </div>
                </div>
            )}
            <div className="grid grid-cols-3  gap-4 mb-6  scrollbar-thin">
                {listBG.map((item, index) => (
                    <div
                        key={index}
                        className={"w-full  relative  rounded-md"}
                        onClick={() => handleImageClick(item)}
                    >
                        <div
                            className={`w-full relative border overflow-hidden rounded-md ${
                                selectedImage === item ? "border-primary" : "border-[#171717/20]"
                            }`}
                        >
                            <img src={item.image || item.url} alt="" className="w-full h-full" />
                        </div>

                        {selectedImage === item ? (
                            <div className="flex justify-center items-center gap-[6px] mt-[10px]">
                                <CheckedSumIcon />
                            </div>
                        ) : (
                            <div className="h-[26px]"></div>
                        )}
                    </div>
                ))}
            </div>
            <div className="flex justify-center mt-[70px] gap-[20px]">
                <Button
                    onClick={handleDoneClick}
                    disabled={!selectedImage}
                    className="btn btn-primary btn-md w-[124px]"
                >
                    Done
                </Button>
                <Button onClick={onClose} className="btn btn-secondary btn-md w-[124px]">
                    Cancel
                </Button>
            </div>
        </ModalUI>
    );
};

export default ModalSelectBG;
