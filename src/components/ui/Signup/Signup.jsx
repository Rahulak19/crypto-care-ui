"use client";

import React, { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Form, Input, Checkbox, Button, Alert } from "antd";
import {
  LockOutlined,
  MailOutlined,
  UserOutlined,
  PhoneOutlined,
  ArrowRightOutlined,
  ThunderboltOutlined,
} from "@ant-design/icons";
import { createAccount, authenticate } from "../../user/UserAuth";
import { setStoredToken } from "../../../lib/token";

const ThreeBackground = dynamic(() => import("../ThreeBackground/ThreeBackground"), {
  ssr: false,
  loading: () => null,
});

const Signup = () => {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const onFinish = async (values) => {
    setError("");
    setSubmitting(true);
    try {
      await createAccount(
        values.name.trim(),
        values.email.trim(),
        values.password,
        values.confirm_password,
        values.mobile_number.trim()
      );

      // Try to sign the new user in straight away; if that fails, send them to login.
      try {
        const data = await authenticate(values.email.trim(), values.password);
        setStoredToken(data.token);
        router.push("/dashboard");
        return;
      } catch {
        router.push("/login");
        return;
      }
    } catch (err) {
      const message = err?.message || "Unable to create your account right now.";
      setError(
        `${message} The account service may be offline — you can still explore the dashboard as a guest.`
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
              <ThunderboltOutlined /> Join Crypto·Care
            </span>
            <p className="auth-visual__title">One account for every market view.</p>
            <p className="auth-visual__text">
              Create an account to sync your watchlist and plan across devices. Prefer to stay
              anonymous? The dashboard is open to everyone.
            </p>
            <ul className="auth-perks">
              <li>Synced watchlist across devices</li>
              <li>Subscription plans and alerts</li>
              <li>No account needed to explore</li>
            </ul>
          </div>
        </section>

        <section className="auth-panel">
          <div className="auth-panel__head">
            <Link href="/dashboard" className="auth-logo">
              CRYPTO<span>·</span>CARE
            </Link>
            <h1 className="auth-title">Create account</h1>
            <p className="auth-subtitle">
              Fill in your details below. It only takes a minute.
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
            name="signup-form"
            layout="vertical"
            requiredMark={false}
            onFinish={onFinish}
            disabled={submitting}
            size="large"
            className="auth-form"
          >
            <div className="auth-form__grid">
              <Form.Item
                label="Full name"
                name="name"
                rules={[{ required: true, message: "Please enter your full name" }]}
              >
                <Input prefix={<UserOutlined />} placeholder="Satoshi Nakamoto" autoComplete="name" />
              </Form.Item>

              <Form.Item
                label="Mobile number"
                name="mobile_number"
                rules={[{ required: true, message: "Please enter your mobile number" }]}
              >
                <Input prefix={<PhoneOutlined />} placeholder="+1 555 000 1234" autoComplete="tel" />
              </Form.Item>
            </div>

            <Form.Item
              label="Email address"
              name="email"
              rules={[
                { required: true, message: "Please enter your email address" },
                { type: "email", message: "Please enter a valid email address" },
              ]}
            >
              <Input prefix={<MailOutlined />} placeholder="you@example.com" autoComplete="email" />
            </Form.Item>

            <div className="auth-form__grid">
              <Form.Item
                label="Password"
                name="password"
                rules={[
                  { required: true, message: "Please enter a password" },
                  { min: 6, message: "Use at least 6 characters" },
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                />
              </Form.Item>

              <Form.Item
                label="Confirm password"
                name="confirm_password"
                dependencies={["password"]}
                rules={[
                  { required: true, message: "Please confirm your password" },
                  ({ getFieldValue }) => ({
                    validator(_, value) {
                      if (!value || getFieldValue("password") === value) {
                        return Promise.resolve();
                      }
                      return Promise.reject(new Error("Passwords do not match"));
                    },
                  }),
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="Repeat your password"
                  autoComplete="new-password"
                />
              </Form.Item>
            </div>

            <Form.Item
              name="terms"
              valuePropName="checked"
              rules={[
                {
                  validator: (_, value) =>
                    value
                      ? Promise.resolve()
                      : Promise.reject(new Error("Please accept the Terms to continue")),
                },
              ]}
            >
              <Checkbox>
                I agree to the <span className="auth-link">Terms</span> and{" "}
                <span className="auth-link">Privacy Policy</span>
              </Checkbox>
            </Form.Item>

            <Button
              type="primary"
              htmlType="submit"
              block
              loading={submitting}
              className="auth-submit"
            >
              {submitting ? "Creating account…" : "Create account"}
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
            Already have an account?{" "}
            <Link href="/login" className="auth-link">
              Sign in
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
};

export default Signup;
