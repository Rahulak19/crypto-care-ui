import {
  IndividualCoinActionTypes,
  ALL_COINS_DETAILS_LOADING,
  ALL_COINS_DETAILS,
  ALL_COINS_DETAILS_FAIL,
} from "../actions/IndividualCoinActionTypes";

export interface IndividualCoinState {
  available: boolean;
  loading: boolean;
  error: string | null;
  data?: any;
}

export const initialIndividualCoinState: IndividualCoinState = {
  available: false,
  loading: false,
  error: null,
};

const IndividualCoinReducer = (
  state: IndividualCoinState = initialIndividualCoinState,
  action: IndividualCoinActionTypes
): IndividualCoinState => {
  switch (action.type) {
    case ALL_COINS_DETAILS_LOADING:
      return { ...state, loading: true, error: null };
    case ALL_COINS_DETAILS:
      return {
        available: true,
        loading: false,
        error: null,
        data: action.payload,
      };
    case ALL_COINS_DETAILS_FAIL:
      return {
        ...state,
        loading: false,
        error: action.payload || "Failed to load coin details.",
      };
    default:
      return state;
  }
};

export default IndividualCoinReducer;
