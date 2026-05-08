import { Middleware, MiddlewareAPI } from "redux";
import { earningAsyncActions } from "../features/configuration/earningSlice";
import { TAppDispatch, TRootState } from "../store";

const _staleMiddlewareClosure = (): Middleware => {
  return (store: MiddlewareAPI<TAppDispatch, TRootState>) => (next) => async (action) => {
    switch (action.type) {
      case earningAsyncActions.deleteEarningStaminaEffect.fulfilled.type: {
        store.dispatch(earningAsyncActions.fetchEarning());
        return next(action);
      }

      default:
        next(action);
        break;
    }
  };
};

export const staleMiddleware = _staleMiddlewareClosure();
