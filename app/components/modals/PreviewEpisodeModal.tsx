import React, { BaseHTMLAttributes, useCallback } from "react";
import ReactDOM from "react-dom";
import { useAppDispatch } from "../../hooks/common";
import { modalSliceActions } from "../../features/modal/modal";

export interface PreviewEpisode {
  episodeTitle: string;
  episodeNumber: string | number;
  episodeImages: string[];
}

export interface IPreviewEpisodeProps extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
  propsState: PreviewEpisode;
}

const PreviewEpisodeModal = ({ container, propsState }: IPreviewEpisodeProps) => {
  const { episodeTitle, episodeNumber, episodeImages } = propsState;
  const dispatch = useAppDispatch();
  const handleClickBackground = useCallback(() => {
    dispatch(modalSliceActions.shiftFromQueue());
  }, [dispatch]);

  return ReactDOM.createPortal(
    <div className="fixed top-0 left-0 bottom-0 right-0 z-50 h-full">
      <div
        onClick={handleClickBackground}
        className="absolute top-0 left-0 bottom-0 right-0 bg-modal-backdrop/70"
      ></div>
      <div className="fixed top-0 left-0 w-full py-4 z-[100] text-center text-black text-2xl bg-[#F2F2F2] h-[64px]">
        {episodeTitle} | <span className="text-[#000000] text-lg">Episode {episodeNumber}</span>
      </div>
      <div className="absolute left-1/2 -translate-x-1/2 block-size-fit-content text-center overflow-y-scroll scrollbar-none h-full mt-[64px]">
        {episodeImages.map((image, index) => (
          <div>
            <img key={index} src={image} alt="" className="z-[10000] w-full" />
          </div>
        ))}
      </div>
    </div>,
    container
  );
};

export default PreviewEpisodeModal;
