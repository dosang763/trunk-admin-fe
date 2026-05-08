import ModalUI from "../bases/ModalUI";
import LoadingIcon from "../icons/LoadingIcon";

interface ModalKOProps {
  isOpen: boolean;
  onClose: () => void;
  translatedText: string;
  isLoading: boolean;
}

const ModalKO = ({ isOpen, onClose, translatedText, isLoading }: ModalKOProps) => {
  return (
    <ModalUI isOpen={isOpen} onClose={onClose} className="w-[900px] max-h-[90vh] !overflow-auto">
      <div className="w-full">
        <div className="text-[#171717] font-bold text-md mb-4">General prompt</div>
        <div className="w-full min-h-[200px] relative">
          {isLoading ? (
            <div className="absolute inset-0 flex justify-center items-center bg-white">
              <div className="h-icon-sm grow-0 shrink-0 flex justify-center items-center">
                <LoadingIcon className="fill-icon-disabled animate-spin" />
              </div>
            </div>
          ) : (
            <div className="whitespace-pre-wrap">{translatedText}</div>
          )}
        </div>
      </div>
    </ModalUI>
  );
};

export default ModalKO;
