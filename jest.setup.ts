import React from "react";
import "@testing-library/jest-dom";

declare global {
  var __TEST_NAV_SEARCH__: string;
}

globalThis.__TEST_NAV_SEARCH__ = "";

const navigationSearchListeners = new Set<() => void>();

let cachedSearchString = "__init__";
let cachedParams: URLSearchParams | null = null;

function getSearchParamsSnapshot(): URLSearchParams {
  const raw = globalThis.__TEST_NAV_SEARCH__;
  if (cachedParams != null && cachedSearchString === raw) {
    return cachedParams;
  }
  cachedSearchString = raw;
  cachedParams = new URLSearchParams(raw);
  return cachedParams;
}

function notifyNavigationSearch() {
  navigationSearchListeners.forEach((listener) => {
    listener();
  });
}

jest.mock("next/navigation", () => ({
  __esModule: true,
  useRouter: () => ({
    back: jest.fn(),
    forward: jest.fn(),
    prefetch: jest.fn(),
    refresh: jest.fn(),
    replace: jest.fn((href: string) => {
      const queryIndex = href.indexOf("?");
      globalThis.__TEST_NAV_SEARCH__ =
        queryIndex >= 0 ? href.slice(queryIndex + 1) : "";
      notifyNavigationSearch();
    }),
    push: jest.fn(),
  }),
  usePathname: () => "/users",
  useSearchParams: () =>
    React.useSyncExternalStore(
      (onStoreChange) => {
        navigationSearchListeners.add(onStoreChange);
        return () => navigationSearchListeners.delete(onStoreChange);
      },
      getSearchParamsSnapshot,
      getSearchParamsSnapshot,
    ),
}));
