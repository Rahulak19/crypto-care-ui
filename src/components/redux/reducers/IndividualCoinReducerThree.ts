import {
  IndividualCoinActionTypesThree,
  ALL_COINS_DETAILS_LOADING_THREE,
  ALL_COINS_DETAILS_THREE,
  ALL_COINS_DETAILS_FAIL_THREE,
} from "../actions/IndividualCoinActionTypesThree";
import type { IndividualCoinState } from "./IndividualCoinReducer";
import { initialIndividualCoinState } from "./IndividualCoinReducer";

const IndividualCoinReducerThree = (
  state: IndividualCoinState = initialIndividualCoinState,
  action: IndividualCoinActionTypesThree
): IndividualCoinState => {
  switch (action.type) {
    case ALL_COINS_DETAILS_LOADING_THREE:
      return { ...state, loading: true, error: null };
    case ALL_COINS_DETAILS_THREE:
      return {
        available: true,
        loading: false,
        error: null,
        data: action.payload,
      };
    case ALL_COINS_DETAILS_FAIL_THREE:
      return {
        ...state,
        loading: false,
        error: action.payload || "Failed to load coin details.",
      };
    default:
      return state;
  }
};

export default IndividualCoinReducerThree;
