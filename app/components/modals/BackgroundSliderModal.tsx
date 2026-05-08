import { ImageBackground } from "@/app/API/AIChapterService3.type";
import React, { useEffect, useState } from "react";
import Slider from "react-slick";
import ModalUI from "../bases/ModalUI";
import { NextArrow, PrevArrow } from "../commons/SliderArrow";

interface BackgroundSliderModalProps {
  images: ImageBackground[];
  isOpen: boolean;
  onClose: () => void;
  startIndex: number;
}

const BackgroundSliderModal: React.FC<BackgroundSliderModalProps> = ({
  images,
  isOpen,
  onClose,
  startIndex,
}) => {
  const [currentSlide, setCurrentSlide] = useState(startIndex);
  const SlickSlider = Slider as unknown as React.FC<any>;

  useEffect(() => {
    setCurrentSlide(startIndex);
  }, [startIndex]);

  useEffect(() => {
    // This effect ensures that the dimensions are updated when the currentSlide changes
    const updateDimensions = () => {
      const currentImage = images[currentSlide];
      if (currentImage) {
        // Update any necessary state or perform actions here
        console.log(`Current image dimensions: ${currentImage.width}x${currentImage.height}`);
      }
    };
    updateDimensions();
  }, [currentSlide, images]);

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
  };

  const isFirstSlide = currentSlide === 0;
  const isLastSlide = currentSlide === images.length - 1;
  return (
    <ModalUI
      isOpen={isOpen}
      onClose={onClose}
      className={`max-w-[688px] ${images[currentSlide].height > 800 && "!overflow-auto"}`}
    >
      <div
        style={{
          maxWidth: "688px",
          height: `${images[currentSlide].height}px`,
        }}
      >
        <SlickSlider
          {...settings}
          nextArrow={
            <NextArrow disabled={isLastSlide || images.length === 1} className="top-[-10px]" />
          }
          prevArrow={<PrevArrow disabled={isFirstSlide || images.length === 1} />}
        >
          {images.map((img, index) => (
            <div key={index} className={`w-[${img.width}px] h-[${img.height}px]`}>
              <img src={img.image || img.url} alt={`Slide ${index}`} className="mx-auto" />
            </div>
          ))}
        </SlickSlider>
      </div>
    </ModalUI>
  );
};

export default BackgroundSliderModal;
