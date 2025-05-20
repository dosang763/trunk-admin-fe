/* eslint-disable @next/next/no-img-element */
import { BaseHTMLAttributes } from "react";
import Modal from "../bases/Modal";

export interface IModalPreviewImageProps extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
  imageUrl: string;
}

const ModalPreviewImage = ({ imageUrl, container }: IModalPreviewImageProps) => {
  return (
    <Modal container={container} className="p-[0px]">
      <img src={imageUrl} alt={imageUrl} width={600} />
    </Modal>
  );
};

export default ModalPreviewImage;
