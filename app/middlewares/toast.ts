import { Middleware, MiddlewareAPI } from "redux";
import { TOAST_MESSAGE } from "../constants/constant";
import { boxAsyncActions } from "../features/configuration/boxConfigurationSlice";
import { earningAsyncActions } from "../features/configuration/earningSlice";
import { marketFeeAsyncActions } from "../features/configuration/marketFeeSlice";
import { otherStatAsyncActions } from "../features/configuration/otherStatSlice";
import { withdrawConfigurationAsyncActions } from "../features/configuration/withdrawConfigurationSlice";
import { toastMessageActions } from "../features/toastMessage/toastMessageSlice";
import { TAppDispatch, TRootState } from "../store";

export const toastMiddleware: Middleware =
  (store: MiddlewareAPI<TAppDispatch, TRootState>) => (next) => async (action) => {
    //Should refactor later, receive reject with value from action.payload
    // if (action.type.toString().includes("rejected")) {
    //     store.dispatch(
    //         toastMessageActions.addToastMessage({
    //             type: "danger",
    //             title: "Error!",
    //             description: "Something went wrong. Please try again!",
    //         })
    //     );
    //     return next(action);
    // }

    switch (action.type) {
      case boxAsyncActions.deleteBoxConfigurations.fulfilled.type: {
        store.dispatch(
          toastMessageActions.addToastMessage({
            title: "Deleted successfully",
            description: "The record has been deleted successfully.",
            type: "success",
          }),
        );
        return next(action);
      }
      case otherStatAsyncActions.updateOtherStat.fulfilled.type: {
        store.dispatch(
          toastMessageActions.addToastMessage({
            title: "Changes saved",
            description: "All your changes have been saved.",
            type: "success",
          }),
        );
        store.dispatch(otherStatAsyncActions.fetchOtherStat());
        return next(action);
      }
      case earningAsyncActions.deleteEarningStaminaEffect.fulfilled.type: {
        store.dispatch(toastMessageActions.addToastMessage(TOAST_MESSAGE.DELETE_SUCCESS));
        return next(action);
      }
      case marketFeeAsyncActions.updateMarketFee.fulfilled.type: {
        store.dispatch(
          toastMessageActions.addToastMessage({
            title: "Changes saved",
            description: "All your changes have been saved.",
            type: "success",
          }),
        );
        store.dispatch(marketFeeAsyncActions.fetchMarketFee());
        return next(action);
      }
      case withdrawConfigurationAsyncActions.updateWithdrawConfig.fulfilled.type: {
        store.dispatch(
          toastMessageActions.addToastMessage({
            title: "Changes saved",
            description: "All your changes have been saved.",
            type: "success",
          }),
        );
        store.dispatch(withdrawConfigurationAsyncActions.fetchWithdrawConfig());
        return next(action);
      }

      default:
        return next(action);
    }
  };
