'use client';
import { GoogleOAuthProvider } from '@react-oauth/google';

const CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

export default function GoogleProvider({ children }: { children: React.ReactNode }) {
  if (!CLIENT_ID || CLIENT_ID === 'your_google_client_id_here') {
    // No client ID configured — render children without Google provider
    return <>{children}</>;
  }
  return (
    <GoogleOAuthProvider clientId={CLIENT_ID}>
      {children}
    </GoogleOAuthProvider>
  );
}
