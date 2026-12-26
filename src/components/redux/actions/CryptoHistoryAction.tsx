import {
  ALL_COINS_HISTORY_LOADING,
  ALL_COINS_HISTORY,
  ALL_COINS_HISTORY_FAIL,
  CryptoDetailsActionTypes,
} from "./CryptoHistoryActionTypes";
import { Dispatch } from "redux";
import { fetchCoinHistory } from "../../../lib/crypto";

export const GetCryptoHistory =
  (coinId: any, timeperiod: any) =>
  async (dispatch: Dispatch<CryptoDetailsActionTypes>) => {
    dispatch({ type: ALL_COINS_HISTORY_LOADING });
    try {
      const payload = await fetchCoinHistory(coinId, timeperiod);
      dispatch({ type: ALL_COINS_HISTORY, payload });
    } catch (error: any) {
      dispatch({
        type: ALL_COINS_HISTORY_FAIL,
        payload: error?.message || "Failed to load price history.",
      });
    }
  };
