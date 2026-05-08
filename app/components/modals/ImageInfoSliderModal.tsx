import React, { useEffect, useMemo, useState } from "react";
import Slider from "react-slick";
import ModalUI from "../bases/ModalUI";
import { NextArrow, PrevArrow } from "../commons/SliderArrow";
import LoadingIcon from "../icons/LoadingIcon";
import { IImageInfo } from "@/app/features/ai-webtoon/create-character/types/ListPrepareCharacterTypes";

interface ImageInfoSliderModalProps {
  images: IImageInfo[];
  isOpen: boolean;
  onClose: () => void;
  startIndex: number;
}

interface ImageDimensions {
  width: number;
  height: number;
}

const ImageInfoSliderModal: React.FC<ImageInfoSliderModalProps> = ({
  images,
  isOpen,
  onClose,
  startIndex,
}) => {
  const [currentSlide, setCurrentSlide] = useState(startIndex);
  const [imageDimensions, setImageDimensions] = useState<ImageDimensions[]>([]);
  const SlickSlider = Slider as unknown as React.FC<any>;

  useEffect(() => {
    if (!isOpen) {
      setCurrentSlide(0);
      setImageDimensions([]);
    } else {
      setCurrentSlide(startIndex);
    }
  }, [isOpen, startIndex]);

  // Preload images and calculate dimensions
  useEffect(() => {
    if (!isOpen) return;

    const loadImages = async () => {
      const dimensions = await Promise.all(
        images.map((item) => {
          return new Promise<ImageDimensions>((resolve) => {
            const image = new Image();
            image.src = item.image;
            image.onload = () => {
              resolve({
                width: image.naturalWidth,
                height: image.naturalHeight,
              });
            };
            image.onerror = () => {
              resolve({ width: 0, height: 0 });
            };
          });
        })
      );
      setImageDimensions(dimensions);
    };

    loadImages();
  }, [images, isOpen]);

  // Calculate max dimensions
  const maxDimensions = useMemo(() => {
    if (imageDimensions.length === 0) return { height: 0, width: 0 };

    const maxHeight = Math.max(...imageDimensions.map((dim) => dim.height));
    const maxWidth = Math.max(...imageDimensions.map((dim) => dim.width));
    return { height: maxHeight, width: maxWidth };
  }, [imageDimensions]);

  if (!isOpen) return null;

  const settings = {
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    initialSlide: currentSlide,
    adaptiveHeight: true,
    beforeChange: (_: number, next: number) => setCurrentSlide(next),
    draggable: false,
    swipe: false,
  };

  const isFirstSlide = currentSlide === 0;
  const isLastSlide = currentSlide === images.length - 1;

  return (
    <ModalUI
      isOpen={isOpen}
      onClose={onClose}
      className={`${maxDimensions.height > 720 ? "overflow-y-auto !overflow-auto" : ""}`}
    >
      {maxDimensions.width === 0 ? (
        <>
          <div className="flex justify-center items-center h-[350px] w-[350px]">
            <div className="w-[34px] h-[37px] animate-spin ">
              <LoadingIcon />
            </div>
          </div>
        </>
      ) : (
        <div className="w-full" style={{ width: `${maxDimensions.width}px` }}>
          <SlickSlider
            key={`slider-${maxDimensions.height}`}
            {...settings}
            nextArrow={
              <NextArrow disabled={isLastSlide || images.length === 1} className="top-[-10px]" />
            }
            prevArrow={<PrevArrow disabled={isFirstSlide || images.length === 1} />}
          >
            {images.map((item, index) => (
              <div key={index} className="flex flex-col items-center overflow-x-auto w-full">
                <img
                  src={item.image}
                  alt={`Slide ${index}`}
                  className="m-auto"
                  style={{
                    height: imageDimensions[index]?.height || "auto",
                    width: imageDimensions[index]?.width || "auto",
                  }}
                />
                {item.info && (
                  <div className="mt-2 w-full max-w-full">
                    <label className="block text-[16px] font-bold mt-[11px]">
                      Character Prompt:
                    </label>
                    <textarea
                      readOnly
                      value={item.info}
                      className="p-3 border rounded-md w-full mt-[10px] border-[#D9D9D9] overflow-auto resize-none min-h-[100px] bg-white outline-none focus:outline-none focus:border-[#D9D9D9] focus:ring-0"
                      style={{
                        userSelect: "all",
                        cursor: "text",
                      }}
                      onFocus={(e) => {
                        e.target.blur();
                        e.target.select();
                      }}
                      onClick={(e) => {
                        e.currentTarget.select();
                      }}
                    />
                  </div>
                )}
              </div>
            ))}
          </SlickSlider>
        </div>
      )}
    </ModalUI>
  );
};

export default ImageInfoSliderModal;
