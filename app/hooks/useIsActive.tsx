import { useRouter } from "next/router";

export function useIsActive({ to, relative }: { to: string; relative?: boolean }) {
  const router = useRouter();
  const path = router.asPath.split("?")[0];

  const isActive = relative ? path.includes(to) : path === to;
  return isActive;
}
