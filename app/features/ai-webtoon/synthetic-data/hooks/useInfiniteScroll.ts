import { debounce } from "lodash";
import { useEffect, useRef } from "react";

interface UseInfiniteScrollProps {
  isLoadingMore: boolean;
  loading: boolean;
  onLoadMore: () => void;
}

export const useInfiniteScroll = ({
  isLoadingMore,
  loading,
  onLoadMore,
}: UseInfiniteScrollProps) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleScroll = debounce(() => {
      const el = containerRef.current;
      if (!el || isLoadingMore || loading) return;

      const { scrollTop, scrollHeight, clientHeight } = el;

      if (scrollTop + clientHeight >= scrollHeight - 100) {
        onLoadMore();
      }
    }, 200);

    const el = containerRef.current;
    if (el) {
      el.addEventListener("scroll", handleScroll);
    }

    return () => {
      if (el) {
        el.removeEventListener("scroll", handleScroll);
      }
      handleScroll.cancel();
    };
  }, [isLoadingMore, loading, onLoadMore]);

  return containerRef;
};
