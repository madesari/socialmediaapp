'use client';

import { Navbar } from './Navbar';

interface HomeLayoutProps {
  children: React.ReactNode;
}

export function HomeLayout({ children }: HomeLayoutProps) {
  return (
    <div className='min-h-screen bg-black'>
      <Navbar />
      <main className='w-full px-0 pt-0'>{children}</main>
    </div>
  );
}
