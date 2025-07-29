import classNames from "classnames";
import { BaseHTMLAttributes, useCallback, useState } from "react";
import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import useQuestionAndAnswer from "@/app/features/customerService/question-answer/useQuestionAndAnswer";
import useModal from "@/app/features/modal/useModal";

export interface IAutomatedReplyModalProps extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
}

const AutomatedReplyModal = ({ container }: IAutomatedReplyModalProps) => {
  const { contentReplyAuto, fetchAutoReply, updateAutoReply } = useQuestionAndAnswer();
  const { shift } = useModal();
  const [content, setContent] = useState(contentReplyAuto);

  const handleChangeAutoReplyContent = useCallback((content: string) => {
    setContent(content);
  }, []);

  const handleClickConfirm = useCallback(async () => {
    updateAutoReply({
      enabled: false,
      content,
    });
    fetchAutoReply();
    shift();
  }, [content, updateAutoReply]);

  return (
    <Modal container={container} className="min-w-[800px]">
      <div
        className={classNames(
          "mt-5 mb-8 text-[21px] leading-[22px] text-center font-semibold w-full flex items-center justify-start"
        )}
      >
        Automated Reply Script
      </div>
      <textarea
        className="px-3 py-5 border border-solid border-[#1717171a] w-full"
        onChange={(e) => handleChangeAutoReplyContent(e.target.value)}
        rows={8}
        defaultValue={content}
      />
      <div className="w-full flex items-center justify-center gap-3">
        <Button
          className="btn btn-primary font-input px-3 py-[10px] rounded-lg"
          onClick={handleClickConfirm}
        >
          Confirm
        </Button>
        <Button className="btn btn-secondary font-input px-3 py-[10px] rounded-lg" onClick={shift}>
          Cancel
        </Button>
      </div>
    </Modal>
  );
};

export default AutomatedReplyModal;
