import { Middleware, MiddlewareAPI } from "redux";
import { TAppDispatch, TRootState } from "../store";

const _netMiddlewareClosure = (): Middleware => {
  return (_store: MiddlewareAPI<TAppDispatch, TRootState>) => (next) => async (action) => {
    switch (action.type) {
      default:
        next(action);
        break;
    }
  };
};

export const netMiddleware = _netMiddlewareClosure();
