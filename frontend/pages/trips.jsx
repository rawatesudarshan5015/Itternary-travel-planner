/**
 * Trips List Page
 * Path: pages/trips.jsx
 * Display all trips for the current user
 */

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import LoadingSpinner from '../components/LoadingSpinner';
import axiosInstance from '../utils/axiosInstance';
import { toast } from 'react-hot-toast';

export default function TripsPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [trips, setTrips] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalTrips, setTotalTrips] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('all');

  // Redirect if not authenticated
  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  // Fetch trips
  useEffect(() => {
    if (status === 'authenticated') {
      fetchTrips();
    }
  }, [status, currentPage, statusFilter]);

  const fetchTrips = async () => {
    try {
      setIsLoading(true);
      const params = {
        page: currentPage,
        limit: 10,
      };
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }

      const response = await axiosInstance.get('/api/trips', { params });
      setTrips(response.data.data);
      setTotalTrips(response.data.pagination.total);
    } catch (error) {
      console.error('Error fetching trips:', error);
      toast.error('Failed to load trips');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteTrip = async (tripId) => {
    if (confirm('Are you sure you want to delete this trip?')) {
      try {
        await axiosInstance.delete(`/api/trips/${tripId}`);
        toast.success('Trip deleted successfully');
        fetchTrips();
      } catch (error) {
        toast.error('Failed to delete trip');
      }
    }
  };

  if (status === 'loading' || isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!session?.user) {
    return null;
  }

  return (
    <>
      <Head>
        <title>My Trips - Itinerary Travel Planner</title>
        <meta name="description" content="View and manage your trips" />
      </Head>

      <Navbar />

      <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">
                My Trips
              </h1>
              <p className="text-gray-600">
                Manage and organize all your travel plans in one place
              </p>
            </div>
            <Link
              href="/trips/create"
              className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition whitespace-nowrap"
            >
              + Create Trip
            </Link>
          </div>

          {/* Filters */}
          <div className="mb-8 flex gap-2 flex-wrap">
            {['all', 'planning', 'upcoming', 'ongoing', 'completed'].map((status) => (
              <button
                key={status}
                onClick={() => {
                  setStatusFilter(status);
                  setCurrentPage(1);
                }}
                className={`px-4 py-2 rounded-lg font-medium transition ${
                  statusFilter === status
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>

          {/* Trips Grid */}
          {trips.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trips.map((trip) => (
                <div
                  key={trip._id}
                  className="bg-white rounded-lg shadow hover:shadow-lg transition overflow-hidden"
                >
                  {/* Cover Image */}
                  {trip.coverImage && (
                    <div className="h-40 bg-gradient-to-br from-blue-400 to-blue-600 overflow-hidden">
                      <img
                        src={trip.coverImage}
                        alt={trip.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  {/* Content */}
                  <div className="p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2">
                      {trip.title}
                    </h3>

                    {trip.destinations.length > 0 && (
                      <p className="text-sm text-gray-600 mb-3">
                        📍 {trip.destinations.map((d) => d.name).join(', ')}
                      </p>
                    )}

                    {/* Dates */}
                    <div className="text-sm text-gray-600 mb-4">
                      <p>
                        🗓️ {new Date(trip.startDate).toLocaleDateString()} -{' '}
                        {new Date(trip.endDate).toLocaleDateString()}
                      </p>
                      <p>⏱️ {trip.duration} days</p>
                    </div>

                    {/* Budget */}
                    {trip.budget.total > 0 && (
                      <div className="mb-4 p-3 bg-gray-100 rounded">
                        <p className="text-sm text-gray-700">
                          Budget: <span className="font-bold">${trip.budget.total}</span>
                        </p>
                        <div className="w-full bg-gray-300 rounded-full h-2 mt-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{
                              width: `${Math.min(
                                (trip.budget.spent / trip.budget.total) * 100,
                                100
                              )}%`,
                            }}
                          />
                        </div>
                        <p className="text-xs text-gray-600 mt-1">
                          ${trip.budget.spent} / ${trip.budget.total}
                        </p>
                      </div>
                    )}

                    {/* Status Badge */}
                    <div className="mb-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          trip.status === 'planning'
                            ? 'bg-yellow-100 text-yellow-800'
                            : trip.status === 'upcoming'
                              ? 'bg-blue-100 text-blue-800'
                              : trip.status === 'ongoing'
                                ? 'bg-green-100 text-green-800'
                                : trip.status === 'completed'
                                  ? 'bg-gray-100 text-gray-800'
                                  : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {trip.status.toUpperCase()}
                      </span>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Link
                        href={`/trips/${trip._id}`}
                        className="flex-1 px-4 py-2 bg-blue-600 text-white text-center rounded-lg font-medium hover:bg-blue-700 transition text-sm"
                      >
                        View
                      </Link>
                      <Link
                        href={`/trips/${trip._id}/edit`}
                        className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 text-center rounded-lg font-medium hover:bg-gray-300 transition text-sm"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDeleteTrip(trip._id)}
                        className="px-4 py-2 bg-red-100 text-red-600 rounded-lg font-medium hover:bg-red-200 transition text-sm"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg mb-4">No trips yet</p>
              <Link
                href="/trips/create"
                className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition"
              >
                Create Your First Trip
              </Link>
            </div>
          )}

          {/* Pagination */}
          {totalTrips > 10 && (
            <div className="mt-8 flex justify-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50"
              >
                Previous
              </button>
              <span className="px-4 py-2 text-gray-700">
                Page {currentPage}
              </span>
              <button
                onClick={() => setCurrentPage((p) => p + 1)}
                disabled={currentPage * 10 >= totalTrips}
                className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
