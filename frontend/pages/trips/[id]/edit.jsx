/**
 * Edit Trip Page
 * Path: pages/trips/[id]/edit.jsx
 */

import { useEffect, useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import Navbar from '../../../components/Navbar';
import Footer from '../../../components/Footer';
import LoadingSpinner from '../../../components/LoadingSpinner';
import axiosInstance from '../../../utils/axiosInstance';
import { toast } from 'react-hot-toast';

export default function EditTripPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const { id } = router.query;
  const [trip, setTrip] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [newItem, setNewItem] = useState({
    day: 1,
    time: '09:00',
    activity: '',
    description: '',
    location: '',
    duration: 60,
    category: 'activity',
    cost: 0,
    notes: '',
  });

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

  const handleTripChange = (e) => {
    const { name, value } = e.target;
    setTrip((prev) => ({
      ...prev,
      [name]: name === 'budget' || name === 'spent' ? Number(value) : value,
    }));
  };

  const handleItemChange = (e) => {
    const { name, value } = e.target;
    setNewItem((prev) => ({
      ...prev,
      [name]: name === 'day' || name === 'duration' || name === 'cost' ? Number(value) : value,
    }));
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      await axiosInstance.post(`/api/trips/${id}/itinerary`, newItem);
      toast.success('Activity added');
      setNewItem({
        day: 1,
        time: '09:00',
        activity: '',
        description: '',
        location: '',
        duration: 60,
        category: 'activity',
        cost: 0,
        notes: '',
      });
      fetchTrip();
    } catch (error) {
      toast.error('Failed to add activity');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveTrip = async (e) => {
    e.preventDefault();
    try {
      setIsSaving(true);
      await axiosInstance.put(`/api/trips/${id}`, trip);
      toast.success('Trip updated');
      router.push(`/trips/${id}`);
    } catch (error) {
      toast.error('Failed to save trip');
    } finally {
      setIsSaving(false);
    }
  };

  if (status === 'loading' || isLoading) {
    return <LoadingSpinner fullScreen />;
  }

  if (!session?.user || !trip) {
    return null;
  }

  return (
    <>
      <Head>
        <title>Edit {trip.title} - Itinerary Travel Planner</title>
      </Head>

      <Navbar />

      <main className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <Link href={`/trips/${id}`} className="text-blue-600 hover:text-blue-700 font-medium mb-4 inline-block">
              ← Back to Trip
            </Link>
            <h1 className="text-4xl font-bold text-gray-900">Edit Trip</h1>
          </div>

          <form onSubmit={handleSaveTrip} className="bg-white rounded-lg shadow-lg p-8 mb-8">
            {/* Trip Details */}
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Trip Details</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">title</label>
                <input
                  type="text"
                  name="title"
                  value={trip.title}
                  onChange={handleTripChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Status</label>
                <select
                  name="status"
                  value={trip.status}
                  onChange={handleTripChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="planning">Planning</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-2">Description</label>
              <textarea
                name="description"
                value={trip.description}
                onChange={handleTripChange}
                rows="4"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Budget */}
            <h3 className="text-xl font-bold text-gray-900 mb-4 mt-8">Budget</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Total Budget</label>
                <input
                  type="number"
                  name="total"
                  value={trip.budget.total}
                  onChange={(e) =>
                    setTrip((prev) => ({
                      ...prev,
                      budget: { ...prev.budget, total: Number(e.target.value) },
                    }))
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Spent</label>
                <input
                  type="number"
                  name="spent"
                  value={trip.budget.spent}
                  onChange={(e) =>
                    setTrip((prev) => ({
                      ...prev,
                      budget: { ...prev.budget, spent: Number(e.target.value) },
                    }))
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Currency</label>
                <select
                  value={trip.budget.currency}
                  onChange={(e) =>
                    setTrip((prev) => ({
                      ...prev,
                      budget: { ...prev.budget, currency: e.target.value },
                    }))
                  }
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="JPY">JPY</option>
                  <option value="INR">INR</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>

          {/* Add Itinerary Item */}
          <form onSubmit={handleAddItem} className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Add Activity</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Day *</label>
                <input
                  type="number"
                  name="day"
                  value={newItem.day}
                  onChange={handleItemChange}
                  min="1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Time</label>
                <input
                  type="time"
                  name="time"
                  value={newItem.time}
                  onChange={handleItemChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-2">Activity *</label>
              <input
                type="text"
                name="activity"
                value={newItem.activity}
                onChange={handleItemChange}
                placeholder="e.g., Visit Eiffel Tower"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-2">Location</label>
              <input
                type="text"
                name="location"
                value={newItem.location}
                onChange={handleItemChange}
                placeholder="e.g., Paris, France"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 font-semibold mb-2">Description</label>
              <textarea
                name="description"
                value={newItem.description}
                onChange={handleItemChange}
                rows="3"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Duration (mins)</label>
                <input
                  type="number"
                  name="duration"
                  value={newItem.duration}
                  onChange={handleItemChange}
                  min="0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Category</label>
                <select
                  name="category"
                  value={newItem.category}
                  onChange={handleItemChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="activity">Activity</option>
                  <option value="transport">Transport</option>
                  <option value="accommodation">Accommodation</option>
                  <option value="dining">Dining</option>
                  <option value="shopping">Shopping</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Cost</label>
                <input
                  type="number"
                  name="cost"
                  value={newItem.cost}
                  onChange={handleItemChange}
                  min="0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSaving}
              className="w-full px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition disabled:opacity-50"
            >
              {isSaving ? 'Adding...' : 'Add Activity'}
            </button>
          </form>
        </div>
      </main>

      <Footer />
    </>
  );
}
