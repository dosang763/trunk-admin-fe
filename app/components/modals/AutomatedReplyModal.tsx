import classNames from "classnames";
import { BaseHTMLAttributes, useCallback, useState } from "react";
import { Button } from "../bases/Button";
import Modal from "../bases/Modal";
import useQuestionAndAnswer from "@/app/features/customerService/question-answer/useQuestionAndAnswer";
import useModal from "@/app/features/modal/useModal";
import EditSumIcon from "../icons/EditSumIcon";
import CheckedSumIcon from "../icons/CheckedSumICon";

export interface IAutomatedReplyModalProps extends BaseHTMLAttributes<HTMLDivElement> {
  container: HTMLElement;
  onActionHandler?: (data?: any) => void;
}

const AutomatedReplyModal = ({
  container,
  onActionHandler: _onActionHandler,
}: IAutomatedReplyModalProps) => {
  const { contentReplyAuto, isReplyAuto, fetchAutoReply, updateAutoReply } = useQuestionAndAnswer();
  const { shift } = useModal();
  const [content, setContent] = useState(contentReplyAuto);
  const [isEditing, setIsEditing] = useState(false);

  const handleChangeAutoReplyContent = useCallback((content: string) => {
    setContent(content);
  }, []);

  const handleClickToggle = useCallback(async () => {
    await updateAutoReply({
      enabled: !isReplyAuto,
      content,
    });
    fetchAutoReply();
    shift();
  }, [content, isReplyAuto, updateAutoReply, fetchAutoReply, shift]);

  const handleEdit = useCallback(() => {
    setIsEditing(true);
  }, []);

  const handleSave = useCallback(async () => {
    await updateAutoReply({
      enabled: isReplyAuto,
      content,
    });
    fetchAutoReply();
    setIsEditing(false);
  }, [content, isReplyAuto, updateAutoReply, fetchAutoReply]);

  const handleCancelEdit = useCallback(() => {
    setContent(contentReplyAuto);
    setIsEditing(false);
  }, [contentReplyAuto]);

  return (
    <Modal container={container} className="min-w-[800px]">
      <div
        className={classNames(
          "mt-5 mb-8 text-[21px] leading-[22px] text-center font-semibold w-full flex items-center justify-start"
        )}
      >
        Automated Reply Script
      </div>

      <div className="w-full flex relative items-start justify-start gap-2">
        {!isEditing ? (
          <>
            <div className="px-3 py-5 border border-solid border-[#1717171a] w-full h-[234px]">
              {content}{" "}
            </div>
            <Button onClick={handleEdit}>
              <EditSumIcon />
            </Button>
          </>
        ) : (
          <>
            <textarea
              className="px-3 py-5 border border-solid border-[#1717171a] w-full"
              onChange={(e) => handleChangeAutoReplyContent(e.target.value)}
              rows={8}
              value={content}
              autoFocus
            />
            <Button onClick={handleSave}>
              <CheckedSumIcon />
            </Button>
          </>
        )}
      </div>

      <div className="w-full flex items-center justify-center gap-3 mt-[10px]">
        <Button
          className="btn btn-primary font-input px-3 py-[10px] rounded-lg"
          onClick={handleClickToggle}
        >
          {isReplyAuto ? "Turn Off Automated Reply" : "Turn On Automated Reply"}
        </Button>
        <Button className="btn btn-secondary font-input px-3 py-[10px] rounded-lg" onClick={shift}>
          Cancel
        </Button>
      </div>
    </Modal>
  );
};

export default AutomatedReplyModal;
