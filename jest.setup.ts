import "@testing-library/jest-dom";

declare global {
  var __TEST_NAV_SEARCH__: string;
}

globalThis.__TEST_NAV_SEARCH__ = "";

jest.mock("next/navigation", () => ({
  __esModule: true,
  useRouter: () => ({
    back: jest.fn(),
    forward: jest.fn(),
    prefetch: jest.fn(),
    refresh: jest.fn(),
    replace: jest.fn(),
    push: jest.fn(),
  }),
  usePathname: () => "/users",
  useSearchParams: () => new URLSearchParams(globalThis.__TEST_NAV_SEARCH__),
}));
