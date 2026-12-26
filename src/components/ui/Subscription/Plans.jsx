"use client";

import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { Button, Modal } from "antd";
import {
  ArrowRightOutlined,
  CheckCircleFilled,
  CrownOutlined,
  RocketOutlined,
  StarOutlined,
  ThunderboltOutlined,
  UserAddOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import { addSubscribe } from "../../user/UserAuth";
import { GetAllPlans } from "../../redux/actions/PlansAction";
import { getStoredToken } from "../../../lib/token";
import { formatNumber, toNumber } from "../../../lib/format";
import PageHeader from "../common/PageHeader";
import { ErrorState } from "../common/States";

const PLAN_ICONS = [
  <StarOutlined key="star" />,
  <ThunderboltOutlined key="bolt" />,
  <CrownOutlined key="crown" />,
  <RocketOutlined key="rocket" />,
];

const buildFeatures = (plan) => [
  plan.perDayCoins
    ? `${formatNumber(plan.perDayCoins, 0)} coin queries per day`
    : "Unlimited coin queries",
  plan.loginPerDay
    ? `Sign in up to ${formatNumber(plan.loginPerDay, 0)} times per day`
    : "Unlimited daily sign-ins",
  `${formatNumber(plan.plan_duration_in_days, 0)}-day plan duration`,
  plan.lifeTimeLimit
    ? `Up to ${plan.lifeTimeLimit} subscriptions per email`
    : "Unlimited subscriptions",
];

const Plans = ({ popup = false, setOpen } = {}) => {
  const dispatch = useDispatch();
  const router = useRouter();
  const plansState = useSelector((state) => state.getPlans);

  const [dialog, setDialog] = useState(null);
  const [submittingId, setSubmittingId] = useState(null);

  useEffect(() => {
    dispatch(GetAllPlans());
  }, [dispatch]);

  const plans = Array.isArray(plansState?.data?.data) ? plansState.data.data : [];
  const loading = Boolean(plansState?.loading);
  const error = plansState?.error || null;
  const showSkeleton = plans.length === 0 && (loading || (!plansState?.available && !error));

  const closeDialog = () => {
    setDialog(null);
    setSubmittingId(null);
  };

  const choosePlan = async (plan) => {
    if (!getStoredToken()) {
      setDialog({ type: "auth", plan });
      return;
    }

    setSubmittingId(plan.id);
    try {
      await addSubscribe(plan.id);
      setDialog({ type: "success", plan });
      if (typeof setOpen === "function") setOpen(false);
    } catch (err) {
      setDialog({
        type: "error",
        plan,
        message: err?.message || "We couldn't activate this plan right now.",
      });
    } finally {
      setSubmittingId(null);
    }
  };

  const retry = () => dispatch(GetAllPlans());

  return (
    <div className={popup ? "plans plans--popup" : "page-container plans"}>
      {!popup ? (
        <PageHeader
          icon={<CrownOutlined />}
          title="Subscription Plans"
          subtitle="Choose the plan that fits your trading workflow. Market data, the screener, news and your local watchlist stay free — an account is only needed to activate a paid plan."
        />
      ) : null}

      {showSkeleton ? (
        <div className="plans-grid" aria-hidden="true">
          {Array.from({ length: 3 }).map((_, index) => (
            <div className="plan-card plan-card--skeleton" key={index}>
              <span className="skeleton" style={{ width: 48, height: 48, borderRadius: "50%" }} />
              <span className="skeleton" style={{ width: "45%", height: 20 }} />
              <span className="skeleton" style={{ width: "60%", height: 34 }} />
              <span className="skeleton" style={{ width: "100%", height: 12 }} />
              <span className="skeleton" style={{ width: "90%", height: 12 }} />
              <span className="skeleton" style={{ width: "100%", height: 44, borderRadius: 10 }} />
            </div>
          ))}
        </div>
      ) : error && plans.length === 0 ? (
        <ErrorState title="Plans unavailable" message={error} onRetry={retry} />
      ) : (
        <div className="plans-grid">
          {plans.map((plan, index) => {
            const featured = index === 1;
            const cost = toNumber(plan.plan_cost_in_usd);
            const isSubmitting = submittingId === plan.id;
            const planId = plan.id ?? `plan-${index}`;
            return (
              <article
                key={planId}
                className={`plan-card ${featured ? "plan-card--featured" : ""}`}
              >
                {featured ? <span className="plan-card__badge">Most popular</span> : null}

                <div className="plan-card__head">
                  <span className="plan-card__icon" aria-hidden="true">
                    {PLAN_ICONS[index % PLAN_ICONS.length]}
                  </span>
                  <h3 className="plan-card__name">{plan.plan_name || `Plan ${index + 1}`}</h3>
                  <p className="plan-card__price">
                    <strong>{cost === 0 ? "Free" : cost === null ? "—" : `$${cost}`}</strong>
                    {cost === 0 || cost === null ? null : <span> / month</span>}
                  </p>
                </div>

                <ul className="plan-card__features">
                  {buildFeatures(plan).map((feature) => (
                    <li key={feature}>
                      <CheckCircleFilled aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  className={`plan-card__cta ${featured ? "plan-card__cta--primary" : ""}`}
                  onClick={() => choosePlan(plan)}
                  disabled={submittingId !== null}
                  aria-busy={isSubmitting}
                >
                  {isSubmitting ? "Activating…" : `Choose ${plan.plan_name || "plan"}`}
                  {isSubmitting ? null : <ArrowRightOutlined aria-hidden="true" />}
                </button>
              </article>
            );
          })}
        </div>
      )}

      <p className="plans__note">
        You can keep using the dashboard, screener, news and watchlist without an account. Plans
        are optional extras.
      </p>

      {/* Sign-in prompt for guests */}
      <Modal
        open={dialog?.type === "auth"}
        onCancel={closeDialog}
        centered
        title="Sign in to choose a plan"
        footer={[
          <Button key="later" onClick={closeDialog}>
            Keep exploring
          </Button>,
          <Button
            key="signup"
            type="primary"
            icon={<UserAddOutlined />}
            onClick={() => {
              closeDialog();
              router.push("/signup");
            }}
          >
            Continue to sign up
          </Button>,
        ]}
      >
        <p className="modal-text">
          {dialog?.plan?.plan_name ? `The ${dialog.plan.plan_name} plan` : "Subscription plans"} is
          linked to a Crypto·Care account. Accounts are optional — you can keep using every market
          view as a guest.
        </p>
      </Modal>

      {/* Subscription success */}
      <Modal
        open={dialog?.type === "success"}
        onCancel={closeDialog}
        centered
        title={
          <span className="modal-title modal-title--success">
            <CheckCircleFilled aria-hidden="true" /> Subscription confirmed!
          </span>
        }
        footer={[
          <Button key="stay" onClick={closeDialog}>
            Stay on plans
          </Button>,
          <Button
            key="dashboard"
            type="primary"
            onClick={() => {
              closeDialog();
              router.push("/dashboard");
            }}
          >
            Go to dashboard
          </Button>,
        ]}
      >
        <p className="modal-text">
          {dialog?.plan?.plan_name
            ? `You're now subscribed to the ${dialog.plan.plan_name} plan.`
            : "Your subscription is active."}{" "}
          Thanks for supporting Crypto·Care — your dashboard keeps working exactly as before.
        </p>
      </Modal>

      {/* Subscription failure */}
      <Modal
        open={dialog?.type === "error"}
        onCancel={closeDialog}
        centered
        title={
          <span className="modal-title modal-title--error">
            <WarningOutlined aria-hidden="true" /> Couldn&apos;t activate your plan
          </span>
        }
        footer={[
          <Button key="close" onClick={closeDialog}>
            Close
          </Button>,
          <Button
            key="retry"
            type="primary"
            loading={submittingId !== null}
            onClick={() => {
              if (dialog?.plan) choosePlan(dialog.plan);
            }}
          >
            Try again
          </Button>,
        ]}
      >
        <p className="modal-text">
          {dialog?.message} The account service may be offline right now — the dashboard, screener,
          news and your local watchlist keep working without an account.
        </p>
      </Modal>
    </div>
  );
};

export default Plans;
