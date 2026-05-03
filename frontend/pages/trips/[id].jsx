/**
 * Trip Details Page
 * Path: pages/trips/[id].jsx
 */

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import LoadingSpinner from '../../components/LoadingSpinner';
import WeatherWidget from '../../components/WeatherWidget';
import axiosInstance from '../../utils/axiosInstance';
import { toast } from 'react-hot-toast';

export default function TripDetailsPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { id } = router.query;
  const [trip, setTrip] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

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
      console.error('Error fetching trip:', error);
      toast.error('Failed to load trip');
      router.push('/trips');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (confirm('Delete this activity?')) {
      try {
        await axiosInstance.delete(`/api/trips/${id}/itinerary/${itemId}`);
        toast.success('Activity deleted');
        fetchTrip();
      } catch (error) {
        toast.error('Failed to delete activity');
      }
    }
  };

  if (status === 'loading' || isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!session?.user || !trip) {
    return null;
  }

  const budgetPercentage = trip.budget.total
    ? Math.min((trip.budget.spent / trip.budget.total) * 100, 100)
    : 0;

  return (
    <>
      <Head>
        <title>{trip.title} - Itinerary Travel Planner</title>
        <meta name="description" content={trip.description} />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-start mb-8">
            <div>
              <Link href="/trips" className="text-blue-600 hover:text-blue-700 font-medium mb-4 inline-block">
                ← Back to Trips
              </Link>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">{trip.title}</h1>
              <p className="text-gray-600">{trip.description}</p>
            </div>
            <div className="flex gap-3">
              <Link
                href={`/trips/${id}/ai-suggestions`}
                className="px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
              >
                ✨ AI Suggestions
              </Link>
              <Link
                href={`/trips/${id}/edit`}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Edit Trip
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Trip Info Card */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Trip Overview</h2>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <p className="text-gray-600 text-sm">Start Date</p>
                    <p className="font-semibold text-lg">
                      {new Date(trip.startDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">End Date</p>
                    <p className="font-semibold text-lg">
                      {new Date(trip.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Duration</p>
                    <p className="font-semibold text-lg">{trip.duration} days</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Trip Type</p>
                    <p className="font-semibold text-lg capitalize">{trip.tripType}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Status</p>
                    <p className="font-semibold text-lg capitalize">{trip.status}</p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Visibility</p>
                    <p className="font-semibold text-lg capitalize">{trip.visibility}</p>
                  </div>
                </div>

                {/* Destinations */}
                {trip.destinations.length > 0 && (
                  <div className="mt-6 pt-6 border-t">
                    <h3 className="font-semibold text-gray-900 mb-3">Destinations</h3>
                    <div className="space-y-2">
                      {trip.destinations.map((dest, idx) => (
                        <div key={idx} className="flex items-start">
                          <span className="text-blue-600 font-bold mr-2">📍</span>
                          <div>
                            <p className="font-medium text-gray-900">{dest.name}</p>
                            <p className="text-sm text-gray-600">{dest.country}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Itinerary Section */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900">Itinerary</h2>
                  <Link
                    href={`/trips/${id}/edit`}
                    className="text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Add Activity
                  </Link>
                </div>

                {trip.itineraryItems.length > 0 ? (
                  <div className="space-y-4">
                    {trip.itineraryItems.sort((a, b) => a.day - b.day).map((item) => (
                      <div
                        key={item._id}
                        className="p-4 border border-gray-200 rounded-lg hover:shadow-md transition"
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <div className="flex items-center gap-3 mb-1">
                              <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                                Day {item.day}
                              </span>
                              <span className="text-gray-600 font-medium">{item.time}</span>
                            </div>
                            <h4 className="text-lg font-semibold text-gray-900">
                              {item.activity}
                            </h4>
                          </div>
                          <button
                            onClick={() => handleDeleteItem(item._id)}
                            className="text-red-600 hover:text-red-700 font-medium text-sm"
                          >
                            Delete
                          </button>
                        </div>

                        {item.location && (
                          <p className="text-sm text-gray-600 mb-2">📍 {item.location}</p>
                        )}
                        {item.description && (
                          <p className="text-gray-700 mb-2">{item.description}</p>
                        )}

                        <div className="flex gap-4 text-sm text-gray-600">
                          <span>⏱️ {item.duration} mins</span>
                          {item.cost > 0 && (
                            <span className="font-semibold text-gray-900">
                              ${item.cost}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-600 text-center py-8">
                    No itinerary items yet.{' '}
                    <Link
                      href={`/trips/${id}/edit`}
                      className="text-blue-600 hover:text-blue-700 font-medium"
                    >
                      Add one now
                    </Link>
                  </p>
                )}
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Budget Card */}
              {trip.budget.total > 0 && (
                <div className="bg-white rounded-lg shadow-md p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Budget</h3>

                  <div className="mb-4">
                    <div className="flex justify-between mb-2">
                      <span className="text-gray-700">Spent</span>
                      <span className="font-semibold">${trip.budget.spent}</span>
                    </div>
                    <div className="flex justify-between mb-4">
                      <span className="text-gray-700">Total</span>
                      <span className="font-semibold">${trip.budget.total}</span>
                    </div>
                  </div>

                  <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                    <div
                      className="bg-green-600 h-3 rounded-full transition-all"
                      style={{ width: `${budgetPercentage}%` }}
                    />
                  </div>

                  <div className="text-center">
                    <p className="text-lg font-bold text-gray-900">
                      {trip.budget.remaining >= 0 ? '+' : ''} ${trip.budget.remaining}
                    </p>
                    <p className="text-sm text-gray-600">Remaining</p>
                  </div>
                </div>
              )}

              {/* Weather Widget */}
              {trip.destinations.length > 0 && (
                <WeatherWidget
                  city={trip.destinations[0].name}
                  country={trip.destinations[0].country}
                />
              )}

              {/* Stats Card */}
              <div className="bg-white rounded-lg shadow-md p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-4">Stats</h3>

                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Travelers</span>
                    <span className="text-2xl font-bold text-blue-600">
                      {trip.travelers.length || 1}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Activities</span>
                    <span className="text-2xl font-bold text-blue-600">
                      {trip.itineraryItems.length}
                    </span>
                  </div>

                  <div className="flex justify-between items-center">
                    <span className="text-gray-700">Total Cost</span>
                    <span className="text-2xl font-bold text-blue-600">
                      ${trip.itineraryItems.reduce((sum, item) => sum + item.cost, 0)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
