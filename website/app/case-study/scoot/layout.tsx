import type { Metadata } from 'next';
export const metadata: Metadata = {
  title: 'Scoot Career Portal | Case study | Jacquelyn Chen',
  description: 'Designing a mobile-first career portal for Scoot: user research, skills-based job discovery, and a usability-driven homepage revision.',
};
export default function ScootLayout({children}:{children:React.ReactNode}) { return <><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Semi+Condensed:wght@600&display=swap" />{children}</>; }
