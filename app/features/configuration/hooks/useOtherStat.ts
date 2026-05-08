import { useAppDispatch, useAppSelector } from "@/app/hooks/common";

const useOtherStat = () => {
  const dispatch = useAppDispatch();
  const otherStatState = useAppSelector((state) => state.otherStat);
  return { ...otherStatState };
};

export default useOtherStat;
