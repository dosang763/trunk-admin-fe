import { useAppSelector } from "@/app/hooks/common";
import { ROLE_ADMIN } from "@/app/utils/enum";

const useAuth = () => {
  const authState = useAppSelector((state) => state.auth);

  const getRoleAccess = (role: ROLE_ADMIN) => {
    return authState.user?.role === role;
  };
  return {
    ...authState,
    isSupperAdmin: authState.user?.role === ROLE_ADMIN.SUPPER_ADMIN,
    getRoleAccess,
  };
};

export default useAuth;
