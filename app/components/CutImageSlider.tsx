import { BASE_MODEL_OPTIONS } from "@/app/constants/constant";
import React, { useEffect, useState } from "react";
import Slider from "react-slick";
import { EAiBaseModelGenImageType, Image } from "../API/AIChapterService3.type";
import ModalUI from "./bases/ModalUI";
import { NextArrow, PrevArrow } from "./commons/SliderArrow";
import DetailCharacterModal from "./DetailCharacterModal";
import moment from "moment";
import { EGpuType } from "../API/AIGenImage3.type";

interface CutImageSliderProps {
  images: Image[];
  isOpen: boolean;
  onClose: () => void;
  startIndex: number;
}

const CutImageSlider: React.FC<CutImageSliderProps> = ({ images, isOpen, onClose, startIndex }) => {
  const [currentSlide, setCurrentSlide] = useState(startIndex);
  const SlickSlider = Slider as unknown as React.FC<any>;
  const [isDetailSketchModalOpen, setIsDetailSketchModalOpen] = useState(false);
  const [sketchImage, setSketchImage] = useState<string | null>(null);

  useEffect(() => setCurrentSlide(startIndex), [startIndex]);

  if (!isOpen) return null;

  const settings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    initialSlide: startIndex,
    adaptiveHeight: true,
    beforeChange: (_: number, next: number) => setCurrentSlide(next),

    draggable: false,
    swipe: false,
  };

  const currentImage = images[currentSlide];
  const isFirstSlide = currentSlide === 0;
  const isLastSlide = currentSlide === images.length - 1;
  const modalHeightClass = currentImage?.imageHeight > 800 ? "" : "";

  const renderConfigDetail = (label: string, value?: string | number) => (
    <div>
      <label className="text-[#171717] font-bold text-md">{label}</label>
      <div>{value || "-"}</div>
    </div>
  );

  const renderPairDetail = (
    label: string,
    value?: string | number | null | undefined,
    img?: string
  ) => (
    <div className="flex items-center gap-1">
      <label className="">- {label}:</label>
      <span>{value || ""}</span>
      {img && (
        <img
          src={img}
          alt={label}
          className="w-10 h-10 object-cover rounded-md cursor-pointer"
          onClick={() => {
            setIsDetailSketchModalOpen(true);
            setSketchImage(img);
          }}
        />
      )}
    </div>
  );

  const renderGPU = (gpu: EGpuType): string => {
    switch (gpu) {
      case EGpuType.RTX_4090:
        return "RTX 4090";
      case EGpuType.RTX_5060_1X:
        return "RTX 5060 1X";
      case EGpuType.RTX_5060_2X:
        return "RTX 5060 2X";
    }
  };

  return (
    <ModalUI
      isOpen={isOpen}
      onClose={onClose}
      className={`max-w-[calc(710px + 4em)] ${modalHeightClass}`}
    >
      <div style={{ maxWidth: "calc(710px)" }}>
        <SlickSlider
          {...settings}
          nextArrow={
            <NextArrow disabled={isLastSlide || images.length === 1} className="top-[-10px]" />
          }
          prevArrow={<PrevArrow disabled={isFirstSlide || images.length === 1} />}
        >
          {images.map((img, index) => (
            <div
              key={index}
              className="flex flex-col items-center overflow-x-auto w-full max-h-[72vh] h-[100%]"
            >
              <div
                className={`w-[${img.imageWidth}px] h-[${img.imageHeight}px] text-center m-auto`}
              >
                <img
                  src={img.finishedImage || img.image}
                  alt={`Slide ${index}`}
                  className="mx-auto"
                />
              </div>

              {img.originalConfig && (
                <div className="flex flex-col gap-2 mt-5 overflow-x-auto select-text">
                  {renderConfigDetail(
                    img.originalConfig?.baseModel === EAiBaseModelGenImageType.SDXL_4_OPT
                      ? "Animagine XL 4.0 opt prompt"
                      : "Flux prompt",
                    img.originalConfig?.baseModel === EAiBaseModelGenImageType.SDXL_4_OPT
                      ? img.originalConfig.danbooruPrompt
                      : img.originalConfig.generalPrompt
                  )}
                  {renderConfigDetail("Negative Prompt", img.originalConfig.negativePrompt)}

                  <div className="flex flex-col gap-2">
                    {renderPairDetail(
                      "Character",
                      img.originalConfig.characters?.map((c) => c.character).join(", ")
                    )}
                    {renderPairDetail(
                      "Controlnet Canny Strength",
                      img.originalConfig.sketchImage
                        ? Number(img.originalConfig.controlNetStrengthCanny)
                        : "",
                      img.originalConfig.sketchImage
                    )}
                    {renderPairDetail(
                      "Controlnet Depth Strength",
                      img.originalConfig.depthImage
                        ? Number(img.originalConfig.controlNetStrengthDepth)
                        : "",

                      img.originalConfig.depthImage
                    )}
                    {renderPairDetail("Seed Number", Number(img.originalConfig.seed))}
                    {renderPairDetail("CFG Scale", Number(img.originalConfig.cfgScale))}
                    {renderPairDetail("Steps", img.originalConfig.steps)}
                    {renderPairDetail("Number of Images", img.originalConfig.numberOfImages)}
                    {renderPairDetail(
                      "Image Size",
                      `${img.originalConfig.imageWidth} x ${img.originalConfig.imageHeight}`
                    )}
                    {renderPairDetail(
                      "Model",
                      BASE_MODEL_OPTIONS.find((o) => o.value === img.originalConfig?.baseModel)
                        ?.label
                    )}
                    {renderPairDetail("GPU", renderGPU(img.gpu as EGpuType) || "")}
                    {renderPairDetail(
                      "Start Time",
                      img.startTime ? moment(img.startTime).format("YYYY-MM-DD HH:mm:ss ") : ""
                    )}
                    {renderPairDetail(
                      "End Time",
                      img.endTime ? moment(img.endTime).format("YYYY-MM-DD HH:mm:ss") : ""
                    )}
                    {renderPairDetail("Duration", img.duration?.toString())}
                  </div>
                </div>
              )}
            </div>
          ))}
        </SlickSlider>
      </div>

      {isDetailSketchModalOpen && (
        <DetailCharacterModal
          isOpen={isDetailSketchModalOpen}
          onClose={() => {
            setIsDetailSketchModalOpen(false), setSketchImage(null);
          }}
          image={sketchImage || ""}
          showDetailLink={false}
        />
      )}
    </ModalUI>
  );
};

export default CutImageSlider;
