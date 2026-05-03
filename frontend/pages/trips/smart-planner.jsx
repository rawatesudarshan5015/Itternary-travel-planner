/**
 * Smart Planner Page
 * Path: pages/trips/smart-planner.jsx
 * AI-powered comprehensive trip generation
 */

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Navbar from '../../components/Navbar';
import Footer from '../../components/Footer';
import LoadingSpinner from '../../components/LoadingSpinner';
import AISuggestions from '../../components/AISuggestions';
import axiosInstance from '../../utils/axiosInstance';
import { toast } from 'react-hot-toast';

const PREFERENCE_OPTIONS = [
  { id: 'hidden-gems', label: '💎 Hidden Gems', description: 'Off-the-beaten-path locations' },
  { id: 'budget-friendly', label: '💰 Budget Friendly', description: 'Low-cost & free alternatives' },
  { id: 'local-food', label: '🍕 Local Foodie', description: 'Street food & local favorites' },
  { id: 'culture', label: '🏛️ History & Culture', description: 'Museums & landmarks' },
  { id: 'adventure', label: '🏔️ Adventure', description: 'Hiking, sports & thrills' },
  { id: 'relaxation', label: '🧘 Relaxation', description: 'Spas, parks & slow travel' },
  { id: 'nightlife', label: '🍸 Nightlife', description: 'Bars, clubs & evening shows' },
  { id: 'photography', label: '📸 Photography', description: 'Most instagrammable spots' },
];

export default function SmartPlannerPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  
  // State
  const [step, setStep] = useState(1);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  const [formData, setFormData] = useState({
    destination: '',
    startDate: '',
    endDate: '',
    budget: 1000,
    currency: 'USD',
    tripType: 'solo',
    preferences: [],
    customPreferences: '',
  });

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'budget' ? Number(value) : value,
    }));
  };

  const togglePreference = (id) => {
    setFormData((prev) => ({
      ...prev,
      preferences: prev.preferences.includes(id)
        ? prev.preferences.filter((p) => p !== id)
        : [...prev.preferences, id],
    }));
  };

  const handleGenerate = async () => {
    if (!formData.destination || !formData.startDate || !formData.endDate) {
      toast.error('Please fill in destination and dates');
      return;
    }

    try {
      setIsGenerating(true);
      setStep(4); // Move to generation step
      
      const prefsString = [
        ...formData.preferences.map(id => PREFERENCE_OPTIONS.find(o => o.id === id).label),
        formData.customPreferences
      ].filter(Boolean).join(', ');

      const response = await axiosInstance.post('/api/ai/smart-plan', {
        destination: formData.destination,
        startDate: formData.startDate,
        endDate: formData.endDate,
        budget: formData.budget,
        currency: formData.currency,
        tripType: formData.tripType,
        preferences: prefsString
      });

      setGeneratedPlan(response.data.data);
      toast.success('Your Smart Plan is ready!');
    } catch (error) {
      toast.error(error.response?.data?.error?.message || 'Failed to generate plan');
      setStep(3);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveTrip = async () => {
    try {
      setIsSaving(true);
      const response = await axiosInstance.post('/api/trips', {
        title: generatedPlan.title,
        description: generatedPlan.description,
        destinations: [{ name: formData.destination, country: '' }],
        startDate: formData.startDate,
        endDate: formData.endDate,
        budget: formData.budget,
        currency: formData.currency,
        tripType: formData.tripType,
        itineraryItems: generatedPlan.itineraryItems
      });

      toast.success('Trip saved successfully!');
      router.push(`/trips/${response.data.data._id}`);
    } catch (error) {
      toast.error('Failed to save trip');
    } finally {
      setIsSaving(false);
    }
  };

  if (status === 'loading') return <LoadingSpinner fullScreen />;
  if (!session?.user) return null;

  return (
    <>
      <Head>
        <title>Smart Planner - AI Trip Generator - Travel Planner</title>
      </Head>

      <Navbar />

      <main className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          
          {/* Progress Bar */}
          <div className="mb-12 relative">
            <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -translate-y-1/2 rounded-full" />
            <div 
              className="absolute top-1/2 left-0 h-1 bg-indigo-600 -translate-y-1/2 rounded-full transition-all duration-500"
              style={{ width: `${((step - 1) / 3) * 100}%` }}
            />
            <div className="relative flex justify-between">
              {[1, 2, 3, 4].map((i) => (
                <div 
                  key={i}
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                    step >= i ? 'bg-indigo-600 text-white scale-110 shadow-lg' : 'bg-white text-gray-400 border border-gray-200'
                  }`}
                >
                  {i}
                </div>
              ))}
            </div>
          </div>

          {/* Step 1: Destination & Dates */}
          {step === 1 && (
            <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl p-8 border border-white/50 animate-fadeIn">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Where are we going? 🌍</h1>
              <p className="text-gray-600 mb-8">Tell us the basics of your dream adventure.</p>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wider">Destination</label>
                  <input
                    type="text"
                    name="destination"
                    value={formData.destination}
                    onChange={handleChange}
                    placeholder="City, Country (e.g., Tokyo, Japan)"
                    className="w-full px-6 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none text-lg transition-all"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wider">Start Date</label>
                    <input
                      type="date"
                      name="startDate"
                      value={formData.startDate}
                      onChange={handleChange}
                      className="w-full px-6 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wider">End Date</label>
                    <input
                      type="date"
                      name="endDate"
                      value={formData.endDate}
                      onChange={handleChange}
                      className="w-full px-6 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all"
                    />
                  </div>
                </div>

                <button
                  onClick={() => setStep(2)}
                  disabled={!formData.destination || !formData.startDate || !formData.endDate}
                  className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 shadow-xl hover:shadow-indigo-200 transition-all disabled:opacity-50 mt-4"
                >
                  Next: Who & How Much? →
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Budget & Type */}
          {step === 2 && (
            <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl p-8 border border-white/50 animate-fadeIn">
              <button onClick={() => setStep(1)} className="text-indigo-600 font-medium mb-4 flex items-center gap-2">
                ← Back
              </button>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Vibe & Budget 💳</h1>
              <p className="text-gray-600 mb-8">Help AI tailor the experience to your wallet and style.</p>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wider">Budget Limit</label>
                    <div className="relative">
                      <span className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400 font-bold">$</span>
                      <input
                        type="number"
                        name="budget"
                        value={formData.budget}
                        onChange={handleChange}
                        className="w-full pl-12 pr-6 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none text-lg transition-all"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wider">Currency</label>
                    <select
                      name="currency"
                      value={formData.currency}
                      onChange={handleChange}
                      className="w-full px-6 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none text-lg transition-all appearance-none"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="INR">INR (₹)</option>
                      <option value="GBP">GBP (£)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-4 uppercase tracking-wider">Trip Type</label>
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {['solo', 'couple', 'family', 'group', 'business'].map((type) => (
                      <button
                        key={type}
                        onClick={() => setFormData(prev => ({ ...prev, tripType: type }))}
                        className={`py-3 rounded-xl border-2 font-bold capitalize transition-all ${
                          formData.tripType === type 
                            ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg scale-105' 
                            : 'bg-white border-gray-100 text-gray-500 hover:border-indigo-200'
                        }`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={() => setStep(3)}
                  className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-bold text-lg hover:bg-indigo-700 shadow-xl hover:shadow-indigo-200 transition-all mt-4"
                >
                  Next: Customize Experience →
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Preferences */}
          {step === 3 && (
            <div className="bg-white/80 backdrop-blur-md rounded-3xl shadow-2xl p-8 border border-white/50 animate-fadeIn">
              <button onClick={() => setStep(2)} className="text-indigo-600 font-medium mb-4 flex items-center gap-2">
                ← Back
              </button>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Personalize It ✨</h1>
              <p className="text-gray-600 mb-8">Select what you love. Our AI will include hidden gems based on these.</p>

              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {PREFERENCE_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => togglePreference(opt.id)}
                      className={`p-4 rounded-2xl border-2 text-left transition-all ${
                        formData.preferences.includes(opt.id)
                          ? 'bg-indigo-50 border-indigo-500 shadow-md scale-[1.02]'
                          : 'bg-white border-gray-100 hover:border-indigo-100'
                      }`}
                    >
                      <h4 className={`font-bold ${formData.preferences.includes(opt.id) ? 'text-indigo-900' : 'text-gray-900'}`}>{opt.label}</h4>
                      <p className="text-xs text-gray-500 mt-1">{opt.description}</p>
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wider">Anything specific? (Famous spots, shops, food)</label>
                  <textarea
                    name="customPreferences"
                    value={formData.customPreferences}
                    onChange={handleChange}
                    placeholder="e.g., I want to visit specific Michelin star ramen shops and see the Ghibli Museum."
                    rows="3"
                    className="w-full px-6 py-4 bg-gray-50 border border-gray-200 rounded-2xl focus:ring-4 focus:ring-indigo-100 focus:border-indigo-500 outline-none transition-all"
                  />
                </div>

                <button
                  onClick={handleGenerate}
                  className="w-full py-6 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl font-bold text-xl hover:from-indigo-700 hover:to-purple-700 shadow-2xl hover:shadow-indigo-300 transition-all mt-4 flex items-center justify-center gap-3"
                >
                  🚀 Magic Start!
                </button>
              </div>
            </div>
          )}

          {/* Step 4: Generation / Preview */}
          {step === 4 && (
            <div className="space-y-8 animate-fadeIn">
              {isGenerating ? (
                <div className="bg-white/80 backdrop-blur-md rounded-3xl p-12 text-center shadow-2xl">
                  <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-8 animate-bounce">
                    <span className="text-4xl">🤖</span>
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-4 animate-pulse">Crafting your perfect itinerary...</h2>
                  <p className="text-gray-600 text-lg max-w-md mx-auto">
                    We're researching local gems, optimizing your route, and balancing your budget for 
                    <span className="font-bold text-indigo-600"> {formData.destination}</span>.
                  </p>
                  <div className="mt-8 flex justify-center gap-2">
                    <div className="w-3 h-3 bg-indigo-600 rounded-full animate-ping" style={{ animationDelay: '0s' }} />
                    <div className="w-3 h-3 bg-indigo-500 rounded-full animate-ping" style={{ animationDelay: '0.2s' }} />
                    <div className="w-3 h-3 bg-indigo-400 rounded-full animate-ping" style={{ animationDelay: '0.4s' }} />
                  </div>
                </div>
              ) : generatedPlan && (
                <>
                  {/* Generated Plan Header */}
                  <div className="bg-white/80 backdrop-blur-md rounded-3xl p-8 shadow-2xl border border-white/50 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div>
                      <span className="px-4 py-1.5 bg-green-100 text-green-700 rounded-full text-xs font-bold uppercase tracking-widest mb-3 inline-block">Plan Generated!</span>
                      <h2 className="text-3xl font-bold text-gray-900 mb-2">{generatedPlan.title}</h2>
                      <p className="text-gray-600">{generatedPlan.description}</p>
                    </div>
                    <div className="flex gap-4">
                      <button 
                         onClick={() => setStep(3)}
                         className="px-6 py-3 bg-white text-gray-700 font-bold rounded-xl border border-gray-200 hover:bg-gray-50 transition-all"
                      >
                        🔄 Redo
                      </button>
                      <button 
                        onClick={handleSaveTrip}
                        disabled={isSaving}
                        className="px-10 py-3 bg-indigo-600 text-white font-bold rounded-xl hover:bg-indigo-700 shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
                      >
                        {isSaving ? 'Saving...' : '💾 Save Trip'}
                      </button>
                    </div>
                  </div>

                  {/* Plan Items */}
                  <AISuggestions 
                    groupedByDay={generatedPlan.itineraryItems.reduce((acc, item) => {
                      if (!acc[item.day]) acc[item.day] = [];
                      acc[item.day].push({
                        ...item,
                        activity: item.activity,
                        estimatedCost: item.cost,
                        tips: item.notes
                      });
                      return acc;
                    }, {})}
                    onAddToTrip={() => {}} // No-op for preview
                    onAddAllDay={() => {}} // No-op for preview
                    currency={formData.currency}
                  />

                  <div className="text-center pb-12">
                    <p className="text-gray-500 mb-6">Want to make changes? You can edit everything after saving.</p>
                    <button 
                      onClick={handleSaveTrip}
                      disabled={isSaving}
                      className="px-12 py-5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-black text-xl rounded-2xl hover:scale-105 transition-all shadow-2xl disabled:opacity-50"
                    >
                      {isSaving ? 'Creating your trip...' : '✨ Start This Journey'}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

        </div>
      </main>

      <Footer />

      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out forwards;
        }
      `}</style>
    </>
  );
}
