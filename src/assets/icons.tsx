import type { ReactNode } from "react";

type FilledProps = { d: string; size?: number };

const FilledIcon = ({ d, size = 20 }: FilledProps) => (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
        <path d={d} />
    </svg>
);

type StrokeProps = { color: string; size: number; children: ReactNode };

const StrokeIcon = ({ color, size, children }: StrokeProps) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ flexShrink: 0 }}
        aria-hidden="true"
    >
        {children}
    </svg>
);

type IconProps = { size?: number };
type StatusIconProps = IconProps & { color?: string };

export const ImageAddIcon = ({ size }: IconProps) => (
    <FilledIcon
        size={size}
        d="M19 7v2.99s-1.99.01-2 0V7h-3s.01-1.99 0-2h3V2h2v3h3v2h-3zm-3 4V8h-3V5H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-8h-3zM5 19l3-4 2 3 3-4 4 5H5z"
    />
);

export const CloseIcon = ({ size }: IconProps) => (
    <FilledIcon
        size={size}
        d="M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"
    />
);

export const SuccessIcon = ({ color = "#4ade80", size = 18 }: StatusIconProps) => (
    <StrokeIcon color={color} size={size}>
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
    </StrokeIcon>
);

export const WarningIcon = ({ color = "#f87171", size = 18 }: StatusIconProps) => (
    <StrokeIcon color={color} size={size}>
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
    </StrokeIcon>
);

export const InfoIcon = ({ color = "#60a5fa", size = 18 }: StatusIconProps) => (
    <StrokeIcon color={color} size={size}>
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
    </StrokeIcon>
);
