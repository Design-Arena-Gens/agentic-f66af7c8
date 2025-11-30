import type { ReactNode } from 'react';
import './globals.css';

export const metadata = {
  title: 'Agentic Voice Studio',
  description:
    'Adaptive Gemini Live voice assistant with agentic design modes and extensible integrations.'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
