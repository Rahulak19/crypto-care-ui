import {
  IndividualCoinActionTypesTwo,
  ALL_COINS_DETAILS_LOADING_TWO,
  ALL_COINS_DETAILS_TWO,
  ALL_COINS_DETAILS_FAIL_TWO,
} from "../actions/IndividualCoinActionTypesTwo";
import type { IndividualCoinState } from "./IndividualCoinReducer";
import { initialIndividualCoinState } from "./IndividualCoinReducer";

const IndividualCoinReducerTwo = (
  state: IndividualCoinState = initialIndividualCoinState,
  action: IndividualCoinActionTypesTwo
): IndividualCoinState => {
  switch (action.type) {
    case ALL_COINS_DETAILS_LOADING_TWO:
      return { ...state, loading: true, error: null };
    case ALL_COINS_DETAILS_TWO:
      return {
        available: true,
        loading: false,
        error: null,
        data: action.payload,
      };
    case ALL_COINS_DETAILS_FAIL_TWO:
      return {
        ...state,
        loading: false,
        error: action.payload || "Failed to load coin details.",
      };
    default:
      return state;
  }
};

export default IndividualCoinReducerTwo;
