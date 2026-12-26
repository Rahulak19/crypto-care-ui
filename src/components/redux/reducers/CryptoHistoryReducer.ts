import {
  ALL_COINS_HISTORY_LOADING,
  ALL_COINS_HISTORY,
  ALL_COINS_HISTORY_FAIL,
  CryptoDetailsActionTypes,
} from "../actions/CryptoHistoryActionTypes";

export interface CryptoHistoryState {
  available: boolean;
  loading: boolean;
  error: string | null;
  data?: any;
}

export const initialCryptoHistoryState: CryptoHistoryState = {
  available: false,
  loading: false,
  error: null,
};

const CryptoHistoryReducer = (
  state: CryptoHistoryState = initialCryptoHistoryState,
  action: CryptoDetailsActionTypes
): CryptoHistoryState => {
  switch (action.type) {
    case ALL_COINS_HISTORY_LOADING:
      return { ...state, loading: true, error: null };
    case ALL_COINS_HISTORY:
      return {
        available: true,
        loading: false,
        error: null,
        data: action.payload,
      };
    case ALL_COINS_HISTORY_FAIL:
      return {
        ...state,
        loading: false,
        error: action.payload || "Failed to load price history.",
      };
    default:
      return state;
  }
};

export default CryptoHistoryReducer;
