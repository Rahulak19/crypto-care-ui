import {
  NewsActionTypes,
  ALL_NEWS,
  ALL_NEWS_LOADING,
  ALL_NEWS_FAIL,
} from "./NewsActionTypes";
import { Dispatch } from "redux";
import { fetchNews } from "../../../lib/crypto";

export const GetTredingNews =
  (newsCategory: string, count: number) =>
  async (dispatch: Dispatch<NewsActionTypes>) => {
    dispatch({ type: ALL_NEWS_LOADING });
    try {
      const payload = await fetchNews(newsCategory, count);
      dispatch({ type: ALL_NEWS, payload });
    } catch (error: any) {
      dispatch({
        type: ALL_NEWS_FAIL,
        payload: error?.message || "Failed to load the latest news.",
      });
    }
  };
