import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'ZoloCalc — калькулятор электродвигателя',
  description: 'Расчёт основных параметров трёхфазного асинхронного электродвигателя.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ru"><body>{children}</body></html>;
}