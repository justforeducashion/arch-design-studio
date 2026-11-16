import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

export function ArrowUpRight(props: IconProps) {
  return <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" {...props}><path d="M4 14 14 4M5 4h9v9" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export function Chevron(props: IconProps) {
  return <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}><path d="m7.5 4 6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export function Trophy(props: IconProps) {
  return <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" {...props}>
    <path d="M15 7h18v11c0 7-4 12-9 12s-9-5-9-12V7Z" stroke="currentColor" strokeWidth="1.25" />
    <path d="M15 11H8v4c0 6 3.5 9 9 9M33 11h7v4c0 6-3.5 9-9 9M24 30v8m-7 3h14m-11-3h8" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    <path d="m24 12 1.4 3 3.3.4-2.4 2.2.6 3.2-2.9-1.6-2.9 1.6.6-3.2-2.4-2.2 3.3-.4L24 12Z" fill="currentColor" />
  </svg>;
}

export function QualityIcon(props: IconProps) {
  return <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" {...props}><path d="M20 4.5 33 10v9.5c0 8-5.5 13.1-13 16-7.5-2.9-13-8-13-16V10l13-5.5Z" stroke="currentColor" strokeWidth="1.2"/><path d="m13.5 20 4.2 4.2 8.8-9" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export function IntegratedIcon(props: IconProps) {
  return <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" {...props}><path d="M20 5v8M20 27v8M5 20h8m14 0h8M9.4 9.4l5.7 5.7m9.8 9.8 5.7 5.7m0-21.2-5.7 5.7m-9.8 9.8-5.7 5.7" stroke="currentColor" strokeWidth="1.2"/><circle cx="20" cy="20" r="7" stroke="currentColor" strokeWidth="1.2"/><circle cx="20" cy="20" r="2" fill="currentColor"/></svg>;
}

export function ContextIcon(props: IconProps) {
  return <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" {...props}><path d="M6 33.5h28M10 33V19l10-8 10 8v14M15 33V23h10v10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/><path d="M20 4.5v4M8 10l2.8 2.8m18.4 0L32 10M4.5 19h4m23 0h4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>;
}

export function SupportIcon(props: IconProps) {
  return <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" {...props}><path d="M7 11h26v19H7zM7 17h26M13 7v8m14-8v8" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/><path d="m14 23 4 4 8-8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export function InstagramIcon(props: IconProps) {
  return <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}><rect x="3" y="3" width="14" height="14" rx="4" stroke="currentColor" strokeWidth="1.25"/><circle cx="10" cy="10" r="3.2" stroke="currentColor" strokeWidth="1.25"/><circle cx="14.45" cy="5.65" r=".8" fill="currentColor"/></svg>;
}

export function LinkedInIcon(props: IconProps) {
  return <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" {...props}><rect x="3" y="3" width="14" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.25"/><path d="M6.2 8.3v5.5m0-7.7v.1m3.4 7.6V8.3m0 2.4c0-1.4 1-2.4 2.3-2.4s2.2 1 2.2 2.4v3.1" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>;
}
