"use client";

import React from "react";
import { WarningOutlined, ReloadOutlined, InboxOutlined } from "@ant-design/icons";

export const ErrorState = ({ title = "Something went wrong", message, onRetry, action, compact = false }) => (
  <div className={`state-box ${compact ? "state-box--compact" : ""}`} role="alert">
    <div className="state-box__icon" aria-hidden="true">
      <WarningOutlined />
    </div>
    <div className="state-box__body">
      <p className="state-box__title">{title}</p>
      {message ? <p className="state-box__message">{message}</p> : null}
    </div>
    <div className="state-box__actions">
      {onRetry ? (
        <button type="button" className="btn-secondary" onClick={onRetry}>
          <ReloadOutlined /> Try again
        </button>
      ) : null}
      {action}
    </div>
  </div>
);

export const EmptyState = ({ icon, title, message, action }) => (
  <div className="state-box state-box--empty">
    <div className="state-box__icon" aria-hidden="true">
      {icon || <InboxOutlined />}
    </div>
    <div className="state-box__body">
      <p className="state-box__title">{title}</p>
      {message ? <p className="state-box__message">{message}</p> : null}
    </div>
    {action ? <div className="state-box__actions">{action}</div> : null}
  </div>
);

export const Skeleton = ({ width, height, radius, className = "" }) => (
  <span
    className={`skeleton ${className}`}
    style={{ width, height, borderRadius: radius }}
    aria-hidden="true"
  />
);

export const ListSkeleton = ({ rows = 6 }) => (
  <div className="list-skeleton" aria-hidden="true">
    {Array.from({ length: rows }).map((_, i) => (
      <div className="list-skeleton__row" key={i}>
        <Skeleton width={30} height={30} radius="50%" />
        <div className="list-skeleton__text">
          <Skeleton width="62%" height={12} radius={6} />
          <Skeleton width="38%" height={10} radius={6} />
        </div>
        <div className="list-skeleton__nums">
          <Skeleton width={64} height={12} radius={6} />
          <Skeleton width={46} height={18} radius={6} />
        </div>
      </div>
    ))}
  </div>
);

export const CardsSkeleton = ({ count = 8 }) => (
  <div className="market-grid" aria-hidden="true">
    {Array.from({ length: count }).map((_, i) => (
      <div className="market-card market-card--skeleton" key={i}>
        <div className="market-card__top">
          <Skeleton width={40} height={40} radius="50%" />
          <div className="list-skeleton__text">
            <Skeleton width={110} height={12} radius={6} />
            <Skeleton width={54} height={10} radius={6} />
          </div>
        </div>
        <Skeleton width={120} height={22} radius={6} />
        <Skeleton width="100%" height={34} radius={8} />
      </div>
    ))}
  </div>
);

export const CoinDetailsSkeleton = () => (
  <div className="details-skeleton" aria-hidden="true">
    <div className="details-skeleton__head">
      <Skeleton width={56} height={56} radius="50%" />
      <div className="list-skeleton__text">
        <Skeleton width={220} height={24} radius={8} />
        <Skeleton width={140} height={14} radius={6} />
      </div>
    </div>
    <Skeleton width="100%" height={340} radius={16} />
    <div className="details-skeleton__grid">
      <Skeleton width="100%" height={220} radius={16} />
      <Skeleton width="100%" height={220} radius={16} />
    </div>
  </div>
);
