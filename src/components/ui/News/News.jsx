"use client";

import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  ReadOutlined,
  ReloadOutlined,
  GlobalOutlined,
  ClockCircleOutlined,
  ExportOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { GetTredingNews } from "../../redux/actions/NewsAction";
import { NEWS_CATEGORIES } from "../../../lib/crypto";
import { timeAgo } from "../../../lib/format";
import PageHeader from "../common/PageHeader";
import { EmptyState, ErrorState } from "../common/States";

const DEFAULT_COUNT = 24;

const NewsImage = ({ src, alt }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="news-card__media news-card__media--fallback" aria-hidden="true">
        <ReadOutlined />
      </div>
    );
  }

  return (
    <div className="news-card__media">
      <img
        src={src}
        alt={alt || ""}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
      />
    </div>
  );
};

const NewsSkeleton = ({ count = 6 }) => (
  <div className="news-grid" aria-hidden="true">
    {Array.from({ length: count }).map((_, index) => (
      <div className="news-card news-card--skeleton" key={index}>
        <span className="skeleton skeleton--block news-card__media" />
        <div className="news-card__body">
          <span className="skeleton" style={{ width: "35%", height: 12 }} />
          <span className="skeleton" style={{ width: "92%", height: 18 }} />
          <span className="skeleton" style={{ width: "70%", height: 18 }} />
          <span className="skeleton" style={{ width: "100%", height: 12 }} />
          <span className="skeleton" style={{ width: "85%", height: 12 }} />
        </div>
      </div>
    ))}
  </div>
);

const News = ({ simplified = false }) => {
  const dispatch = useDispatch();
  const [category, setCategory] = useState("All");
  const newsState = useSelector((state) => state.news);
  const count = simplified ? 3 : DEFAULT_COUNT;

  useEffect(() => {
    dispatch(GetTredingNews(category, count));
  }, [category, count, dispatch]);

  const items = Array.isArray(newsState?.data?.data) ? newsState.data.data : [];
  const loading = Boolean(newsState?.loading);
  const error = newsState?.error || null;
  const hasData = items.length > 0;
  const showSkeleton = !hasData && (loading || (!newsState?.available && !error));

  const retry = () => dispatch(GetTredingNews(category, count));

  const body = (
    <>
      {!simplified ? (
        <div className="filter-chips" role="group" aria-label="Filter news by topic">
          {NEWS_CATEGORIES.map((item) => {
            const active = category === item;
            return (
              <button
                key={item}
                type="button"
                className={`filter-chip ${active ? "filter-chip--active" : ""}`}
                aria-pressed={active}
                onClick={() => setCategory(item)}
              >
                {item}
              </button>
            );
          })}
        </div>
      ) : null}

      {showSkeleton ? (
        <NewsSkeleton count={simplified ? 3 : 6} />
      ) : error && !hasData ? (
        <ErrorState
          title="Couldn't load the news"
          message={error}
          onRetry={retry}
          compact={simplified}
        />
      ) : !hasData ? (
        <EmptyState
          icon={<SearchOutlined />}
          title={category === "All" ? "No news stories right now" : `No ${category} stories right now`}
          message="Fresh headlines arrive throughout the day. Try another topic or check back shortly."
          action={
            <>
              <button type="button" className="btn-secondary" onClick={retry}>
                <ReloadOutlined /> Refresh
              </button>
              {category !== "All" ? (
                <button type="button" className="btn-ghost" onClick={() => setCategory("All")}>
                  View all news
                </button>
              ) : null}
            </>
          }
        />
      ) : (
        <>
          {error ? (
            <div className="inline-alert" role="alert">
              <p>{error} Showing the most recent stories we have.</p>
              <button type="button" className="btn-ghost btn-sm" onClick={retry}>
                Retry
              </button>
            </div>
          ) : null}

          <div className="news-grid" aria-busy={loading}>
            {items.map((item) => (
              <article className="news-card" key={item.id}>
                <a
                  className="news-card__media-link"
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <NewsImage src={item.imageUrl} alt="" />
                </a>
                <div className="news-card__body">
                  <div className="news-card__meta">
                    <span className="news-source">
                      <GlobalOutlined aria-hidden="true" /> {item.source || "Crypto news"}
                    </span>
                    <span className="news-time">
                      <ClockCircleOutlined aria-hidden="true" /> {timeAgo(item.publishedAt)}
                    </span>
                  </div>

                  <h2 className="news-card__title">
                    <a href={item.url} target="_blank" rel="noopener noreferrer">
                      {item.title}
                    </a>
                  </h2>

                  {item.excerpt ? <p className="news-card__excerpt">{item.excerpt}</p> : null}

                  <a
                    className="news-card__more"
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Read full story: ${item.title}`}
                  >
                    Read full story <ExportOutlined aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </>
  );

  if (simplified) {
    return <section className="news-embed" aria-label="Latest crypto news">{body}</section>;
  }

  return (
    <div className="page-container">
      <PageHeader
        icon={<ReadOutlined />}
        title="Crypto News"
        subtitle="The latest headlines and market updates from leading crypto publishers."
        actions={
          <button
            type="button"
            className="btn-secondary"
            onClick={retry}
            disabled={loading}
            aria-label="Refresh news"
          >
            <ReloadOutlined spin={loading} /> Refresh
          </button>
        }
      />
      {body}
    </div>
  );
};

export default News;
