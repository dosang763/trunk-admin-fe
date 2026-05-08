import React, { useCallback, useEffect, useRef, useState } from "react";
import ModalUI from "../bases/ModalUI";
import LoadingIcon from "../icons/LoadingIcon";

interface ViewFileModalProps {
  isOpen: boolean;
  onClose: () => void;
  fileUrl: string | null;
  fileName: string;
}

const ViewFileModal: React.FC<ViewFileModalProps> = ({ isOpen, onClose, fileUrl, fileName }) => {
  const [loading, setLoading] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const reloadInterval = useRef<NodeJS.Timeout | null>(null);

  const createGdocsUrl = (url: string | null) => {
    return url ? `https://docs.google.com/viewer?url=${url}&embedded=true` : "";
  };

  const pdfUrl = createGdocsUrl(fileUrl);

  const clearReloadInterval = () => {
    if (reloadInterval.current) {
      clearInterval(reloadInterval.current);
      reloadInterval.current = null;
    }
  };

  const onIframeLoaded = useCallback(() => {
    setLoading(false);
    clearReloadInterval();
  }, []);

  useEffect(() => {
    if (isOpen) {
      setLoading(true); // Reset loading state when modal opens
      reloadInterval.current = setInterval(() => {
        try {
          if (iframeRef.current?.contentWindow?.document.body?.innerHTML === "") {
            iframeRef.current.src = pdfUrl;
          } else if (iframeRef.current?.contentWindow?.document.body?.innerHTML.trim() !== "") {
            onIframeLoaded();
          }
        } catch (e) {
          // Ignore CORS errors; iframe is loading
        }
      }, 4000);
    } else {
      clearReloadInterval();
      setLoading(false);
    }

    return clearReloadInterval;
  }, [pdfUrl, isOpen, onIframeLoaded]);

  return (
    <ModalUI isOpen={isOpen} onClose={onClose} className="w-[1220px]">
      <div className="relative h-[600px]">
        {loading && (
          <div className="absolute inset-0 flex justify-center items-center bg-white">
            <div className="w-[20px] h-[20px] animate-spin">
              <LoadingIcon />
            </div>
          </div>
        )}
        <iframe
          ref={iframeRef}
          className={`w-full h-full ${loading ? "invisible" : "visible"}`}
          onLoad={onIframeLoaded}
          src={pdfUrl}
          title={fileName}
        ></iframe>
      </div>
    </ModalUI>
  );
};

export default ViewFileModal;
