/**
 * AI Suggestions Page
 * Path: pages/trips/[id]/ai-suggestions.jsx
 * AI-powered itinerary generation for a specific trip
 */

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import LoadingSpinner from '../../../components/LoadingSpinner';
import AISuggestions from '../../../components/AISuggestions';
import axiosInstance from '../../../utils/axiosInstance';
import { toast } from 'react-hot-toast';

export default function AISuggestionsPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { id } = router.query;
  const [trip, setTrip] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState('all');

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  useEffect(() => {
    if (id && status === 'authenticated') {
      fetchTrip();
    }
  }, [id, status]);

  const fetchTrip = async () => {
    try {
      setIsLoading(true);
      const response = await axiosInstance.get(`/api/trips/${id}`);
      setTrip(response.data.data);
    } catch (error) {
      toast.error('Failed to load trip');
      router.push('/trips');
    } finally {
      setIsLoading(false);
    }
  };

  const generateSuggestions = async () => {
    try {
      setIsGenerating(true);
      setSuggestions([]);
      const response = await axiosInstance.post('/api/ai/generate-itinerary', {
        tripId: id,
      });
      setSuggestions(response.data.data.suggestions);
      toast.success(`Generated ${response.data.data.totalSuggestions} activity suggestions!`);
    } catch (error) {
      const msg = error.response?.data?.error?.message || 'Failed to generate suggestions';
      toast.error(msg);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAddToTrip = async (suggestion) => {
    try {
      await axiosInstance.post(`/api/trips/${id}/itinerary`, {
        day: suggestion.day,
        time: suggestion.time,
        activity: suggestion.activity,
        description: suggestion.description,
        location: suggestion.location,
        duration: suggestion.duration,
        category: suggestion.category,
        cost: suggestion.estimatedCost || 0,
        notes: suggestion.tips || '',
      });
      toast.success(`"${suggestion.activity}" added to your trip!`);
      // Remove from suggestions
      setSuggestions((prev) => prev.filter((s) => s !== suggestion));
      // Refresh trip data
      fetchTrip();
    } catch (error) {
      toast.error('Failed to add activity to trip');
    }
  };

  const addAllDaySuggestions = async (day) => {
    const dayItems = suggestions.filter((s) => s.day === day);
    let added = 0;
    for (const item of dayItems) {
      try {
        await axiosInstance.post(`/api/trips/${id}/itinerary`, {
          day: item.day,
          time: item.time,
          activity: item.activity,
          description: item.description,
          location: item.location,
          duration: item.duration,
          category: item.category,
          cost: item.estimatedCost || 0,
          notes: item.tips || '',
        });
        added++;
      } catch {
        // continue with rest
      }
    }
    if (added > 0) {
      toast.success(`Added ${added} activities for Day ${day}!`);
      setSuggestions((prev) => prev.filter((s) => s.day !== day));
      fetchTrip();
    }
  };

  if (status === 'loading' || isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!session?.user || !trip) {
    return null;
  }

  // Group suggestions by day
  const filteredSuggestions =
    categoryFilter === 'all'
      ? suggestions
      : suggestions.filter((s) => s.category === categoryFilter);

  const groupedByDay = filteredSuggestions.reduce((acc, item) => {
    if (!acc[item.day]) acc[item.day] = [];
    acc[item.day].push(item);
    return acc;
  }, {});

  const categories = ['all', 'activity', 'dining', 'shopping', 'transport', 'accommodation', 'other'];

  return (
    <>
      <Head>
        <title>AI Suggestions - {trip.title} - Travel Planner</title>
        <meta name="description" content={`AI-powered itinerary suggestions for ${trip.title}`} />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <Link
              href={`/trips/${id}`}
              className="text-blue-600 hover:text-blue-700 font-medium mb-4 inline-block"
            >
              ← Back to {trip.title}
            </Link>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-white/50">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
                    <span className="text-4xl">✨</span>
                    AI Travel Planner
                  </h1>
                  <p className="text-gray-600 text-lg">
                    Let AI plan the perfect itinerary for{' '}
                    <span className="font-semibold text-indigo-600">{trip.title}</span>
                  </p>
                  <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-500">
                    <span>📍 {trip.destinations.map((d) => d.name).join(', ') || 'No destinations'}</span>
                    <span>📅 {trip.duration} days</span>
                    {trip.budget.total > 0 && (
                      <span>
                        💰 {trip.budget.currency} {trip.budget.total}
                      </span>
                    )}
                    <span className="capitalize">👤 {trip.tripType}</span>
                  </div>
                </div>

                <button
                  onClick={generateSuggestions}
                  disabled={isGenerating || trip.destinations.length === 0}
                  className={`px-8 py-4 rounded-xl font-bold text-lg transition-all whitespace-nowrap shadow-lg ${
                    isGenerating
                      ? 'bg-gray-200 text-gray-500 cursor-wait'
                      : trip.destinations.length === 0
                        ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        : 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white hover:from-indigo-700 hover:to-purple-700 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0'
                  }`}
                >
                  {isGenerating ? (
                    <span className="flex items-center gap-3">
                      <svg className="animate-spin h-6 w-6" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Generating...
                    </span>
                  ) : suggestions.length > 0 ? (
                    '🔄 Regenerate'
                  ) : (
                    '✨ Generate Itinerary'
                  )}
                </button>
              </div>

              {trip.destinations.length === 0 && (
                <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
                  <p className="text-amber-800">
                    ⚠️ Add at least one destination to your trip before generating suggestions.{' '}
                    <Link href={`/trips/${id}/edit`} className="text-amber-700 font-semibold underline">
                      Edit trip
                    </Link>
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Generating Skeleton */}
          {isGenerating && (
            <div className="space-y-6 animate-pulse">
              {[1, 2, 3].map((day) => (
                <div key={day} className="bg-white/80 rounded-2xl shadow p-6 border border-white/50">
                  <div className="h-6 bg-indigo-100 rounded-full w-32 mb-6" />
                  <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex gap-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-xl flex-shrink-0" />
                        <div className="flex-1 space-y-2">
                          <div className="h-5 bg-gray-100 rounded-full w-3/4" />
                          <div className="h-4 bg-gray-50 rounded-full w-1/2" />
                          <div className="h-3 bg-gray-50 rounded-full w-1/4" />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <p className="text-center text-indigo-600 font-medium text-lg">
                🤖 AI is crafting your perfect itinerary... This may take 10-20 seconds.
              </p>
            </div>
          )}

          {/* Suggestions */}
          {!isGenerating && suggestions.length > 0 && (
            <>
              {/* Category Filters */}
              <div className="mb-6 flex gap-2 flex-wrap">
                {categories.map((cat) => {
                  const count =
                    cat === 'all'
                      ? suggestions.length
                      : suggestions.filter((s) => s.category === cat).length;
                  if (count === 0 && cat !== 'all') return null;
                  return (
                    <button
                      key={cat}
                      onClick={() => setCategoryFilter(cat)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        categoryFilter === cat
                          ? 'bg-indigo-600 text-white shadow-md'
                          : 'bg-white/80 text-gray-700 border border-gray-200 hover:bg-white hover:shadow'
                      }`}
                    >
                      {cat === 'all' ? '🌟 All' : cat.charAt(0).toUpperCase() + cat.slice(1)} ({count})
                    </button>
                  );
                })}
              </div>

              {/* Day Groups */}
              <AISuggestions
                groupedByDay={groupedByDay}
                onAddToTrip={handleAddToTrip}
                onAddAllDay={addAllDaySuggestions}
                currency={trip.budget?.currency || 'USD'}
              />
            </>
          )}

          {/* Empty State */}
          {!isGenerating && suggestions.length === 0 && trip.destinations.length > 0 && (
            <div className="text-center py-20">
              <div className="text-8xl mb-6">🗺️</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-3">
                Ready to plan your adventure?
              </h2>
              <p className="text-gray-600 text-lg mb-8 max-w-md mx-auto">
                Click "Generate Itinerary" to get AI-powered activity suggestions tailored to your trip.
              </p>
            </div>
          )}

          {/* Trip's existing activities count */}
          {trip.itineraryItems.length > 0 && (
            <div className="mt-8 p-4 bg-white/60 backdrop-blur-sm rounded-xl border border-gray-100">
              <p className="text-gray-600 text-sm text-center">
                Your trip currently has <strong>{trip.itineraryItems.length}</strong> activities planned.
                AI will generate complementary suggestions.
              </p>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
