import type React from "react";

// Native: no DOM portals. The web build uses portal.web.ts instead.
export type PortalFn = (children: React.ReactNode, container: Element) => React.ReactPortal;
export const createPortal: PortalFn | null = null;
