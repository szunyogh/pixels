import type { CSSProperties } from "react";

type CssVars = { [name: `--${string}`]: string | number };

export const cssVars = (vars: CssVars) => vars as unknown as CSSProperties;
