import React, {
  BaseHTMLAttributes,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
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

  const BATCH_SIZE = 20;
  const [visibleCount, setVisibleCount] = useState<number>(BATCH_SIZE);
  const rScroll = useRef<HTMLDivElement>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const data = useMemo(() => episodeImages || [], [episodeImages]);

  useEffect(() => {
    setVisibleCount(BATCH_SIZE);
  }, [data.length]);

  const loadMore = useCallback(() => {
    setVisibleCount((prev) => Math.min(prev + BATCH_SIZE, data.length));
  }, [data.length]);

  useEffect(() => {
    const el = rScroll.current;
    if (!el) return;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        const { scrollTop, scrollHeight, clientHeight } = el;
        if (scrollTop + clientHeight >= scrollHeight - 200) {
          loadMore();
        }
      });
    };
    el.addEventListener("scroll", onScroll);
    return () => {
      el.removeEventListener("scroll", onScroll);
    };
  }, [loadMore]);

  useEffect(() => {
    const el = sentinelRef.current;
    const root = rScroll.current || undefined;
    if (!el || !root) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { root, threshold: 0.1 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
    };
  }, [visibleCount, loadMore]);

  const LazyImage: React.FC<{ src: string; index: number }> = ({ src }) => {
    const [inView, setInView] = useState(false);
    const rItem = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const el = rItem.current;
      const root = rScroll.current || undefined;
      if (!el) return;
      const io = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting) setInView(true);
        },
        { root, threshold: 0.1 }
      );
      io.observe(el);
      return () => {
        io.disconnect();
      };
    }, []);

    return (
      <div ref={rItem} className="w-full">
        {!inView ? (
          <div className="w-full h-[300px] bg-[#f2f2f2]" />
        ) : (
          <img src={src} alt="" className="z-[10000] w-full" loading="lazy" />
        )}
      </div>
    );
  };

  return ReactDOM.createPortal(
    <div className="fixed top-0 left-0 bottom-0 right-0 z-50 h-full">
      <div
        onClick={handleClickBackground}
        className="absolute top-0 left-0 bottom-0 right-0 bg-modal-backdrop/70"
      ></div>
      <div className="fixed top-0 left-0 w-full py-4 z-[100] text-center text-black text-2xl bg-[#F2F2F2] h-[64px]">
        {episodeTitle} | <span className="text-[#000000] text-lg">Episode {episodeNumber}</span>
      </div>
      <div
        ref={rScroll}
        className="absolute left-1/2 -translate-x-1/2 block-size-fit-content text-center overflow-y-scroll scrollbar-none h-full mt-[64px]"
      >
        {data.slice(0, visibleCount).map((image, index) => (
          <div key={index} ref={index === visibleCount - 2 ? sentinelRef : null}>
            <LazyImage src={image} index={index} />
          </div>
        ))}
      </div>
    </div>,
    container
  );
};

export default PreviewEpisodeModal;
