'use client';

import React from "react";
import { Provider } from "react-redux";
import Store from "../components/redux/Store";
import UserProvider from "../components/user/UserContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <Provider store={Store}>
      <UserProvider>
        {children}
      </UserProvider>
    </Provider>
  );
}
