import {
  ALL_PLANS,
  ALL_PLANS_LOADING,
  ALL_PLANS_FAIL,
  PlansActionTypes,
} from "../actions/PlansActionTypes";

export interface PlansState {
  available: boolean;
  loading: boolean;
  error: string | null;
  data?: any;
}

export const initialPlansState: PlansState = {
  available: false,
  loading: false,
  error: null,
};

const PlansReducer = (
  state: PlansState = initialPlansState,
  action: PlansActionTypes
): PlansState => {
  switch (action.type) {
    case ALL_PLANS_LOADING:
      return { ...state, loading: true, error: null };
    case ALL_PLANS:
      return {
        available: true,
        loading: false,
        error: null,
        data: action.payload,
      };
    case ALL_PLANS_FAIL:
      return {
        ...state,
        loading: false,
        error: action.payload || "Failed to load subscription plans.",
      };
    default:
      return state;
  }
};

export default PlansReducer;
