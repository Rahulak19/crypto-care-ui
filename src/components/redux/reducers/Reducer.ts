import {
  CoinActionTypes,
  ALL_COINS,
  ALL_COINS_LOADING,
  ALL_COINS_FAIL,
} from "../actions/CoinActionTypes";

export interface CoinState {
  available: boolean;
  loading: boolean;
  error: string | null;
  data?: any;
}

export const initialCoinState: CoinState = {
  available: false,
  loading: false,
  error: null,
};

const CoinReducer = (
  state: CoinState = initialCoinState,
  action: CoinActionTypes
): CoinState => {
  switch (action.type) {
    case ALL_COINS_LOADING:
      return { ...state, loading: true, error: null };
    case ALL_COINS:
      return {
        available: true,
        loading: false,
        error: null,
        data: action.payload,
      };
    case ALL_COINS_FAIL:
      return {
        ...state,
        loading: false,
        error: action.payload || "Failed to load market data.",
      };
    default:
      return state;
  }
};

export default CoinReducer;
