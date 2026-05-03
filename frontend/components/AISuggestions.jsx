/**
 * AI Suggestions Component
 * Path: components/AISuggestions.jsx
 * Displays AI-generated activity cards grouped by day
 */

import { useState } from 'react';

const CATEGORY_ICONS = {
  activity: '🎯',
  dining: '🍽️',
  shopping: '🛍️',
  transport: '🚗',
  accommodation: '🏨',
  other: '📌',
};

const CATEGORY_COLORS = {
  activity: 'from-blue-500 to-indigo-500',
  dining: 'from-orange-500 to-red-500',
  shopping: 'from-pink-500 to-rose-500',
  transport: 'from-green-500 to-emerald-500',
  accommodation: 'from-purple-500 to-violet-500',
  other: 'from-gray-500 to-slate-500',
};

const CATEGORY_BG = {
  activity: 'bg-blue-50 border-blue-200',
  dining: 'bg-orange-50 border-orange-200',
  shopping: 'bg-pink-50 border-pink-200',
  transport: 'bg-green-50 border-green-200',
  accommodation: 'bg-purple-50 border-purple-200',
  other: 'bg-gray-50 border-gray-200',
};

export default function AISuggestions({ groupedByDay, onAddToTrip, onAddAllDay, currency = 'USD' }) {
  const [addingItem, setAddingItem] = useState(null);
  const [addingDay, setAddingDay] = useState(null);

  const handleAddItem = async (suggestion) => {
    setAddingItem(suggestion);
    await onAddToTrip(suggestion);
    setAddingItem(null);
  };

  const handleAddAllDay = async (day) => {
    setAddingDay(day);
    await onAddAllDay(day);
    setAddingDay(null);
  };

  const days = Object.keys(groupedByDay)
    .map(Number)
    .sort((a, b) => a - b);

  if (days.length === 0) {
    return null;
  }

  return (
    <div className="space-y-8">
      {days.map((day) => {
        const items = groupedByDay[day];
        const totalCost = items.reduce((sum, item) => sum + (item.estimatedCost || 0), 0);
        const totalDuration = items.reduce((sum, item) => sum + (item.duration || 0), 0);

        return (
          <div
            key={day}
            className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg border border-white/50 overflow-hidden transition-all hover:shadow-xl"
          >
            {/* Day Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-5 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-xl">{day}</span>
                </div>
                <div>
                  <h3 className="text-white font-bold text-xl">Day {day}</h3>
                  <p className="text-indigo-100 text-sm">
                    {items.length} activities • ~{Math.round(totalDuration / 60)}h • ~{currency}{' '}
                    {totalCost}
                  </p>
                </div>
              </div>
              {onAddAllDay && (
                <button
                  onClick={() => handleAddAllDay(day)}
                  disabled={addingDay === day}
                  className="px-5 py-2.5 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-xl transition-all text-sm backdrop-blur-sm disabled:opacity-50"
                >
                  {addingDay === day ? 'Adding...' : '+ Add All'}
                </button>
              )}
            </div>

            {/* Activities */}
            <div className="p-5 space-y-4">
              {items.map((suggestion, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-xl border transition-all hover:shadow-md ${
                    CATEGORY_BG[suggestion.category] || CATEGORY_BG.other
                  }`}
                  style={{
                    animationDelay: `${idx * 80}ms`,
                    animation: 'fadeInUp 0.4s ease-out forwards',
                  }}
                >
                  <div className="flex items-start gap-4">
                    {/* Category Icon */}
                    <div
                      className={`w-14 h-14 rounded-xl bg-gradient-to-br ${
                        CATEGORY_COLORS[suggestion.category] || CATEGORY_COLORS.other
                      } flex items-center justify-center flex-shrink-0 shadow-md`}
                    >
                      <span className="text-2xl">
                        {CATEGORY_ICONS[suggestion.category] || CATEGORY_ICONS.other}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h4 className="font-bold text-gray-900 text-lg leading-tight">
                            {suggestion.activity}
                          </h4>
                          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              🕐 {suggestion.time}
                            </span>
                            <span className="flex items-center gap-1">
                              ⏱️ {suggestion.duration} min
                            </span>
                            {suggestion.estimatedCost > 0 && (
                              <span className="flex items-center gap-1 font-semibold text-gray-700">
                                💰 {currency} {suggestion.estimatedCost}
                              </span>
                            )}
                            <span className="inline-block px-2.5 py-0.5 bg-white/80 rounded-full text-xs font-medium capitalize">
                              {suggestion.category}
                            </span>
                          </div>
                        </div>

                        {/* Add Button */}
                        {onAddToTrip && (
                          <button
                            onClick={() => handleAddItem(suggestion)}
                            disabled={addingItem === suggestion}
                            className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all text-sm whitespace-nowrap shadow hover:shadow-lg disabled:opacity-50 hover:-translate-y-0.5 active:translate-y-0"
                          >
                            {addingItem === suggestion ? '...' : '+ Add'}
                          </button>
                        )}
                      </div>

                      {suggestion.description && (
                        <p className="text-gray-700 mt-2 text-sm leading-relaxed">
                          {suggestion.description}
                        </p>
                      )}

                      {suggestion.location && (
                        <p className="text-gray-500 text-sm mt-1.5">
                          📍 {suggestion.location}
                        </p>
                      )}

                      {suggestion.tips && (
                        <div className="mt-2 px-3 py-2 bg-white/60 rounded-lg border border-amber-100">
                          <p className="text-sm text-amber-800">
                            💡 <span className="font-medium">Tip:</span> {suggestion.tips}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* CSS Animation */}
      <style jsx global>{`
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(12px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
