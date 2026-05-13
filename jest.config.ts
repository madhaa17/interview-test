import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({
  dir: "./",
});

const config: Config = {
  coverageProvider: "v8",
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/$1",
  },
  passWithNoTests: true,

  collectCoverageFrom: [
    "<rootDir>/lib/**/*.{ts,tsx}",
    "<rootDir>/hooks/**/*.ts",
    "<rootDir>/components/users/**/*.{ts,tsx}",
    "<rootDir>/components/providers/**/*.{ts,tsx}",
  ],
  coveragePathIgnorePatterns: [
    "<rootDir>/node_modules/",
    "<rootDir>/lib/test/",
  ],

  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },
};

export default createJestConfig(config);
