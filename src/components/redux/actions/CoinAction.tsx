import { Dispatch } from "redux";
import {
  CoinActionTypes,
  ALL_COINS,
  ALL_COINS_LOADING,
  ALL_COINS_FAIL,
} from "./CoinActionTypes";
import { fetchMarketData } from "../../../lib/crypto";

export const GetAllCoins =
  () => async (dispatch: Dispatch<CoinActionTypes>) => {
    dispatch({ type: ALL_COINS_LOADING });
    try {
      const payload = await fetchMarketData();
      dispatch({ type: ALL_COINS, payload });
    } catch (error: any) {
      dispatch({
        type: ALL_COINS_FAIL,
        payload: error?.message || "Failed to load market data.",
      });
    }
  };
