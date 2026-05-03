// Frontend - _app.jsx
// Root component with NextAuth SessionProvider and global styles

import React, { useState, useEffect } from 'react';
import { SessionProvider } from 'next-auth/react';
import { Toaster } from 'react-hot-toast';
import Head from 'next/head';
import '../styles/globals.css';
import ErrorBoundary from '../components/ErrorBoundary';
import LoadingSpinner from '../components/LoadingSpinner';

export default function App({
  Component,
  pageProps: { session, ...pageProps },
}) {
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const handleStart = () => setIsLoading(true);
    const handleStop = () => setIsLoading(false);

    // Optional: Add route change listeners if using Next.js Router events
    // import { useRouter } from 'next/router';
    // const router = useRouter();
    // router.events.on('routeChangeStart', handleStart);
    // router.events.on('routeChangeComplete', handleStop);
    // router.events.on('routeChangeError', handleStop);
  }, []);

  return (
    <>
      <Head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta
          name="description"
          content="Itinerary Travel Planner - AI-powered travel planning made easy"
        />
        <meta name="theme-color" content="#000000" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <SessionProvider session={session}>
        <ErrorBoundary>
          {isLoading && <LoadingSpinner fullScreen />}
          <Component {...pageProps} />
          <Toaster
            position="bottom-right"
            reverseOrder={false}
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                style: {
                  background: '#10b981',
                },
              },
              error: {
                style: {
                  background: '#ef4444',
                },
              },
            }}
          />
        </ErrorBoundary>
      </SessionProvider>
    </>
  );
}
