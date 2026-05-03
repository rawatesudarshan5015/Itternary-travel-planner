/**
 * Dashboard Page - Protected Route (Requires Authentication)
 * Path: pages/dashboard.jsx
 */

import { useSession, signOut } from 'next-auth/react';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import Head from 'next/head';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LoadingSpinner from '../components/LoadingSpinner';

export default function DashboardPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [isLoading, setIsLoading] = useState(true);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    } else if (status === 'authenticated') {
      setIsLoading(false);
    }
  }, [status, router]);

  if (isLoading || status === 'loading') {
    return <LoadingSpinner fullScreen />;
  }

  if (!session?.user) {
    return null;
  }

  return (
    <>
      <Head>
        <title>Dashboard - Itinerary Travel Planner</title>
        <meta name="description" content="Your travel dashboard" />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Section */}
          <div className="mb-12">
            <div className="bg-white rounded-lg shadow-md p-8">
              <div className="flex flex-col sm:flex-row items-center gap-6">
                {/* User Avatar */}
                {session.user.image && (
                  <img
                    src={session.user.image}
                    alt={session.user.name}
                    className="w-24 h-24 rounded-full border-4 border-blue-500 shadow-lg"
                  />
                )}

                {/* Welcome Message */}
                <div className="flex-1 text-center sm:text-left">
                  <h1 className="text-4xl font-bold text-gray-900 mb-2">
                    Welcome, {session.user.name}!
                  </h1>
                  <p className="text-gray-600 text-lg mb-4">
                    You're signed in as{' '}
                    <span className="font-semibold">{session.user.email}</span>
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <button
                      onClick={() => router.push('/trips/smart-planner')}
                      className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-bold hover:shadow-lg transition-all flex items-center gap-2"
                    >
                      ✨ Smart Planner
                    </button>
                    <button
                      onClick={() => router.push('/trips')}
                      className="px-6 py-3 bg-blue-100 text-blue-700 rounded-lg font-semibold hover:bg-blue-200 transition-colors"
                    >
                      View My Trips
                    </button>
                    <button
                      onClick={() => signOut({ redirect: false })}
                      className="px-6 py-3 bg-gray-300 text-gray-800 rounded-lg font-semibold hover:bg-gray-400 transition-colors"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-blue-600 mb-2">0</div>
                <p className="text-gray-600 font-medium">Active Trips</p>
                <p className="text-gray-500 text-sm mt-1">
                  Create your first trip to get started
                </p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-green-600 mb-2">0</div>
                <p className="text-gray-600 font-medium">Completed Trips</p>
                <p className="text-gray-500 text-sm mt-1">
                  Share your travel experiences
                </p>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="text-center">
                <div className="text-4xl font-bold text-orange-600 mb-2">0</div>
                <p className="text-gray-600 font-medium">Saved Destinations</p>
                <p className="text-gray-500 text-sm mt-1">
                  Bookmark places to visit
                </p>
              </div>
            </div>
          </div>

          {/* Features Overview */}
          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Features Available
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                {
                  title: '🗺️ Trip Planning',
                  description: 'Create and manage your travel itineraries',
                },
                {
                  title: '💰 Budget Tracking',
                  description: 'Keep track of your travel expenses',
                },
                {
                  title: '🌍 Destination Search',
                  description: 'Discover new places with AI recommendations',
                },
                {
                  title: '🤖 AI Itineraries',
                  description: 'Get personalized travel plans with Gemini AI',
                },
                {
                  title: '🌤️ Weather Forecast',
                  description: 'Check weather for your destinations',
                },
                {
                  title: '🛣️ Route Optimization',
                  description: 'Find the best route using Google Maps',
                },
              ].map((feature, idx) => (
                <div
                  key={idx}
                  className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                >
                  <h3 className="font-semibold text-gray-900 mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 text-sm">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Session Info (Development Only) */}
          {process.env.NODE_ENV === 'development' && (
            <div className="mt-12 bg-gray-800 rounded-lg shadow-md p-6 text-gray-100 font-mono text-xs overflow-auto">
              <h3 className="text-white font-bold mb-4">
                🔐 Session Info (Dev Only)
              </h3>
              <pre>{JSON.stringify(session, null, 2)}</pre>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
