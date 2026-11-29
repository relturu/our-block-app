import type { PortalFn } from "./portal";

// Web only: react-dom's createPortal (react-dom ships no TS types here).
// eslint-disable-next-line @typescript-eslint/no-require-imports
export const createPortal: PortalFn | null = require("react-dom").createPortal;
