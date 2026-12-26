import {
  NewsActionTypes,
  ALL_NEWS,
  ALL_NEWS_LOADING,
  ALL_NEWS_FAIL,
} from "../actions/NewsActionTypes";

export interface NewsState {
  available: boolean;
  loading: boolean;
  error: string | null;
  data?: any;
}

export const initialNewsState: NewsState = {
  available: false,
  loading: false,
  error: null,
};

const NewsReducer = (
  state: NewsState = initialNewsState,
  action: NewsActionTypes
): NewsState => {
  switch (action.type) {
    case ALL_NEWS_LOADING:
      return { ...state, loading: true, error: null };
    case ALL_NEWS:
      return {
        available: true,
        loading: false,
        error: null,
        data: action.payload,
      };
    case ALL_NEWS_FAIL:
      return {
        ...state,
        loading: false,
        error: action.payload || "Failed to load the latest news.",
      };
    default:
      return state;
  }
};

export default NewsReducer;
