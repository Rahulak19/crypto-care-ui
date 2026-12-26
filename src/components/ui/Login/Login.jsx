"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Form, Input, Checkbox, Button, Alert } from "antd";
import {
  LockOutlined,
  MailOutlined,
  ArrowRightOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";
import { authenticate } from "../../user/UserAuth";
import { setStoredToken } from "../../../lib/token";

const ThreeBackground = dynamic(() => import("../ThreeBackground/ThreeBackground"), {
  ssr: false,
  loading: () => null,
});

const Login = () => {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const onFinish = async (values) => {
    setError("");
    setSubmitting(true);
    try {
      const data = await authenticate(values.username.trim(), values.password);
      setStoredToken(data.token);
      router.push("/dashboard");
    } catch (err) {
      const message = err?.message || "Unable to sign in right now.";
      setError(
        `${message} The account service may be offline — you can still continue to the dashboard without signing in.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <section className="auth-visual" aria-hidden="true">
          <ThreeBackground />
          <div className="auth-visual__content">
            <span className="auth-eyebrow">
              <ThunderboltOutlined /> Real-time market intelligence
            </span>
            <p className="auth-visual__title">Track every market move in one place.</p>
            <p className="auth-visual__text">
              Live prices, interactive charts, a custom screener and breaking crypto news — and the
              dashboard works even without an account.
            </p>
            <ul className="auth-perks">
              <li>Live prices for the top 100 coins</li>
              <li>Personal watchlist saved on your device</li>
              <li>Custom market screener &amp; news feed</li>
            </ul>
          </div>
        </section>

        <section className="auth-panel">
          <div className="auth-panel__head">
            <Link href="/dashboard" className="auth-logo">
              CRYPTO<span>·</span>CARE
            </Link>
            <h1 className="auth-title">Welcome back</h1>
            <p className="auth-subtitle">
              Sign in to sync your account. Login is optional — every market view is available as a
              guest.
            </p>
          </div>

          {error ? (
            <Alert
              type="warning"
              showIcon
              message={error}
              className="auth-alert"
              role="alert"
            />
          ) : null}

          <Form
            name="login-form"
            layout="vertical"
            requiredMark={false}
            initialValues={{ remember: true }}
            onFinish={onFinish}
            disabled={submitting}
            size="large"
            className="auth-form"
          >
            <Form.Item
              label="Email or username"
              name="username"
              rules={[{ required: true, message: "Please enter your email or username" }]}
            >
              <Input
                prefix={<MailOutlined />}
                placeholder="you@example.com"
                autoComplete="username"
              />
            </Form.Item>

            <Form.Item
              label="Password"
              name="password"
              rules={[{ required: true, message: "Please enter your password" }]}
            >
              <Input.Password
                prefix={<LockOutlined />}
                placeholder="Enter your password"
                autoComplete="current-password"
              />
            </Form.Item>

            <div className="auth-row">
              <Form.Item name="remember" valuePropName="checked" noStyle>
                <Checkbox>Remember me</Checkbox>
              </Form.Item>
            </div>

            <Button
              type="primary"
              htmlType="submit"
              block
              loading={submitting}
              className="auth-submit"
            >
              {submitting ? "Signing in…" : "Sign in"}
              {!submitting ? <ArrowRightOutlined /> : null}
            </Button>
          </Form>

          <div className="auth-guest">
            <span>Just browsing?</span>
            <Link href="/dashboard" className="auth-guest__link">
              Continue to dashboard <ArrowRightOutlined />
            </Link>
          </div>

          <p className="auth-switch">
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="auth-link">
              Create one
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
};

export default Login;
