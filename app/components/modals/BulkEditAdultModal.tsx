import { useState } from "react";
import { modalSliceActions } from "../../features/modal/modal";
import { useAppDispatch } from "../../hooks/common";
import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import RadioButton from "../bases/RadioButton";
import { Input } from "@/app/components/bases/Input";

export interface IBulkEditAdultModalProps {
  container: HTMLElement;
  onActionHandler?: (data?: any) => void;
  propsState?: {
    totalAdult19?: number;
    totalAdult17?: number;
  };
}

const BulkEditAdultModal = ({
  container,
  onActionHandler,
  propsState,
}: IBulkEditAdultModalProps) => {
  const dispatch = useAppDispatch();
  const [adultType, setAdultType] = useState<string>("19+");

  const handleUpdate = () => {
    dispatch(
      modalSliceActions.addToFirstIndexOfQueue({
        type: "popup/confirm-adult-image",
        onActionHandler: onActionHandler,
        propsState: {
          typeConfirm: "updateAdult",
          adultType: adultType,
          totalAdultComics19: propsState?.totalAdult19,
          totalAdultComics17: propsState?.totalAdult17,
        },
      }),
    );
  };

  return (
    <Modal container={container} className="w-[400px]">
      <div className="relative mt-9">
        <p className="text-[20px] text-[#171717] whitespace-pre-line text-center font-semibold">
          Bulk Edit Adult Images
        </p>
      </div>
      <div className="flex items-center justify-center gap-10 mt-8">
        <div className="flex items-center gap-2">
          <Input
            id="Adult19"
            type="radio"
            value={1}
            checked={adultType === "19+"}
            onChange={(e) => setAdultType("19+")}
            className="w-5 h-5 cursor-pointer"
          />
          <label htmlFor="Adult" className="cursor-pointer select-none">
            Adult(19+)
          </label>
        </div>
        <div className="flex items-center gap-2">
          <Input
            id="Adult17.5"
            type="radio"
            value={1}
            checked={adultType === "17.5+"}
            onChange={(e) => setAdultType("17.5+")}
            className="w-5 h-5 cursor-pointer"
          />
          <label htmlFor="Adult17.5" className="cursor-pointer select-none">
            Adult(17.5)
          </label>
        </div>
      </div>
      <div className="w-full flex items-center justify-center gap-3 mt-10 mb-4">
        <Button className="btn btn-primary btn-md" onClick={handleUpdate}>
          Update
        </Button>
      </div>
    </Modal>
  );
};

export default BulkEditAdultModal;
