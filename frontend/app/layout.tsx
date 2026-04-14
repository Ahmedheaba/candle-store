import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from 'react-hot-toast';
import Navbar from '@/components/layout/Navbar';
import CartDrawer from '@/components/cart/CartDrawer';
import CartSync from '@/components/cart/CartSync';
import Footer from '@/components/layout/Footer';
import GoogleProvider from '@/components/auth/GoogleProvider';

export const metadata: Metadata = {
  title: 'Lumière — Candles & Concrete',
  description: 'Handcrafted candles and sculptural concrete objects for the modern home.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <GoogleProvider>
          <CartSync />
          <Navbar />
          <CartDrawer />
          <main>{children}</main>
          <Footer />
          <Toaster
            position="bottom-right"
            toastOptions={{
              style: {
                background: '#FAF7F2',
                color: '#2C2416',
                border: '1px solid #E8DDD0',
                fontFamily: 'Jost, sans-serif',
                fontSize: '0.875rem',
              },
            }}
          />
        </GoogleProvider>
      </body>
    </html>
  );
}
