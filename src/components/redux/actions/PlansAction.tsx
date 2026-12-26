import {
  ALL_PLANS,
  ALL_PLANS_LOADING,
  ALL_PLANS_FAIL,
  PlansActionTypes,
} from "./PlansActionTypes";
import { Dispatch } from "redux";
import { fetchPlans } from "../../../lib/crypto";

export const GetAllPlans =
  () => async (dispatch: Dispatch<PlansActionTypes>) => {
    dispatch({ type: ALL_PLANS_LOADING });
    try {
      const payload = await fetchPlans();
      dispatch({ type: ALL_PLANS, payload });
    } catch (error: any) {
      dispatch({
        type: ALL_PLANS_FAIL,
        payload: error?.message || "Failed to load subscription plans.",
      });
    }
  };
