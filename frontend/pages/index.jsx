// Frontend - pages/index.jsx
// Home/Landing Page

import React from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function Home() {
  const { data: session } = useSession();
  const router = useRouter();

  return (
    <>
      <Head>
        <title>Itinerary Travel Planner - AI-Powered Travel Planning</title>
        <meta
          name="description"
          content="Create smart travel itineraries with AI. Plan your trips with interactive maps, budget tracking, and weather forecasts."
        />
        <meta property="og:title" content="Itinerary Travel Planner" />
        <meta
          property="og:description"
          content="Create smart travel itineraries with AI"
        />
        <meta property="og:type" content="website" />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        {/* Hero Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl sm:text-6xl font-bold text-gray-900 mb-6">
              Plan Your Perfect Trip
            </h1>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              Create amazing travel itineraries powered by AI. Get smart recommendations,
              interactive maps, budget tracking, and weather forecasts all in one place.
            </p>

            {!session ? (
              <button
                onClick={() => router.push('/login')}
                className="inline-flex items-center px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition shadow-lg hover:shadow-xl"
              >
                <svg
                  className="w-5 h-5 mr-3"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Sign In with Google
              </button>
            ) : (
              <Link href="/dashboard" className="inline-flex items-center px-8 py-4 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition shadow-lg hover:shadow-xl">
                Go to Dashboard
              </Link>
            )}
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-4xl font-bold text-gray-900 mb-12 text-center">
              Features
            </h2>

            <div className="grid md:grid-cols-3 gap-8">
              {/* Feature 1 */}
              <div className="p-6 rounded-lg border border-gray-200 hover:shadow-lg transition">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <span className="text-2xl">🤖</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  AI-Powered Itineraries
                </h3>
                <p className="text-gray-600">
                  Gemini AI generates smart, day-wise travel plans based on attractions,
                  weather, and your preferences.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="p-6 rounded-lg border border-gray-200 hover:shadow-lg transition">
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                  <span className="text-2xl">🗺️</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Interactive Maps
                </h3>
                <p className="text-gray-600">
                  Visualize your itinerary on Google Maps with routes, markers, and travel
                  times between destinations.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="p-6 rounded-lg border border-gray-200 hover:shadow-lg transition">
                <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-4">
                  <span className="text-2xl">💰</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Budget Tracking
                </h3>
                <p className="text-gray-600">
                  Track expenses by category and monitor spending in real-time against your
                  trip budget.
                </p>
              </div>

              {/* Feature 4 */}
              <div className="p-6 rounded-lg border border-gray-200 hover:shadow-lg transition">
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-4">
                  <span className="text-2xl">🌤️</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Weather Forecasts
                </h3>
                <p className="text-gray-600">
                  Get daily weather predictions for your destinations to pack and plan
                  activities accordingly.
                </p>
              </div>

              {/* Feature 5 */}
              <div className="p-6 rounded-lg border border-gray-200 hover:shadow-lg transition">
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4">
                  <span className="text-2xl">🎯</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Route Optimization
                </h3>
                <p className="text-gray-600">
                  Minimize travel distance with smart route optimization between
                  destinations.
                </p>
              </div>

              {/* Feature 6 */}
              <div className="p-6 rounded-lg border border-gray-200 hover:shadow-lg transition">
                <div className="w-12 h-12 bg-pink-100 rounded-lg flex items-center justify-center mb-4">
                  <span className="text-2xl">📱</span>
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  Offline Access
                </h3>
                <p className="text-gray-600">
                  View your itineraries offline when you don't have internet connection
                  during your travels.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        {!session && (
          <section className="py-20 px-4 sm:px-6 lg:px-8 bg-blue-600 text-white text-center">
            <h2 className="text-4xl font-bold mb-6">Ready to Start Planning?</h2>
            <p className="text-lg mb-8 max-w-2xl mx-auto">
              Sign in with Google to create your first trip and discover amazing destinations.
            </p>
            <button
              onClick={() => signIn('google')}
              className="px-8 py-4 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition shadow-lg"
            >
              Get Started Now
            </button>
          </section>
        )}
      </main>

      <Footer />
    </>
  );
}
