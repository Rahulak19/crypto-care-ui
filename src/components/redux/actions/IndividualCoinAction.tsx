import { Dispatch } from "redux";
import {
  IndividualCoinActionTypes,
  ALL_COINS_DETAILS_LOADING,
  ALL_COINS_DETAILS,
  ALL_COINS_DETAILS_FAIL,
} from "./IndividualCoinActionTypes";
import {
  IndividualCoinActionTypesTwo,
  ALL_COINS_DETAILS_LOADING_TWO,
  ALL_COINS_DETAILS_TWO,
  ALL_COINS_DETAILS_FAIL_TWO,
} from "./IndividualCoinActionTypesTwo";
import {
  IndividualCoinActionTypesThree,
  ALL_COINS_DETAILS_LOADING_THREE,
  ALL_COINS_DETAILS_THREE,
  ALL_COINS_DETAILS_FAIL_THREE,
} from "./IndividualCoinActionTypesThree";
import { fetchCoinDetails } from "../../../lib/crypto";

export const GetIndividualCoinDetails =
  (coinId: any) => async (dispatch: Dispatch<IndividualCoinActionTypes>) => {
    dispatch({ type: ALL_COINS_DETAILS_LOADING });
    try {
      const payload = await fetchCoinDetails(coinId);
      dispatch({ type: ALL_COINS_DETAILS, payload });
    } catch (error: any) {
      dispatch({
        type: ALL_COINS_DETAILS_FAIL,
        payload: error?.message || "Failed to load coin details.",
      });
    }
  };

export const GetIndividualCoinDetailsTwo =
  (coinId: any) => async (dispatch: Dispatch<IndividualCoinActionTypesTwo>) => {
    dispatch({ type: ALL_COINS_DETAILS_LOADING_TWO });
    try {
      const payload = await fetchCoinDetails(coinId);
      dispatch({ type: ALL_COINS_DETAILS_TWO, payload });
    } catch (error: any) {
      dispatch({
        type: ALL_COINS_DETAILS_FAIL_TWO,
        payload: error?.message || "Failed to load coin details.",
      });
    }
  };

export const GetIndividualCoinDetailsThree =
  (coinId: any) => async (dispatch: Dispatch<IndividualCoinActionTypesThree>) => {
    dispatch({ type: ALL_COINS_DETAILS_LOADING_THREE });
    try {
      const payload = await fetchCoinDetails(coinId);
      dispatch({ type: ALL_COINS_DETAILS_THREE, payload });
    } catch (error: any) {
      dispatch({
        type: ALL_COINS_DETAILS_FAIL_THREE,
        payload: error?.message || "Failed to load coin details.",
      });
    }
  };
