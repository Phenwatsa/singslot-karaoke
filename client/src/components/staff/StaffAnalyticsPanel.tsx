import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart3,
  Calendar,
  Clock,
  DollarSign,
  TrendingUp,
  Users,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { GlassCard } from '../layout/GlassCard';
import { getBangkokTodayString } from '../../utils/date';

interface PeakSlotMetric {
  slotIndex: number;
  bookedCount: number;
}

interface RoomSummaryMetric {
  roomId: string;
  roomNumber: string;
  type: 'SMALL' | 'MEDIUM' | 'LARGE';
  bookedHours: number;
  revenue: number;
  occupancyRatePercent: number;
}

interface ReportSummaryData {
  totalConfirmedBookings: number;
  totalBookedHours: number;
  totalRevenue: number;
  occupancyRatePercent: number;
  byChannel: {
    ONLINE: number;
    WALK_IN: number;
  };
  peakSlots: PeakSlotMetric[];
  byRoom: RoomSummaryMetric[];
}

interface StaffAnalyticsPanelProps {
  token: string | null;
}

const TIER_BADGE: Record<string, string> = {
  SMALL: 'bg-sky-50 text-sky-700 border-sky-200',
  MEDIUM: 'bg-purple-50 text-purple-700 border-purple-200',
  LARGE: 'bg-amber-50 text-amber-800 border-amber-200'
};

function formatSlotLabel(slotIndex: number): string {
  const startHour = 10 + slotIndex;
  const endHour = startHour + 1;
  return `${String(startHour).padStart(2, '0')}:00–${String(endHour).padStart(2, '0')}:00`;
}

export const StaffAnalyticsPanel: React.FC<StaffAnalyticsPanelProps> = ({ token }) => {
  const today = getBangkokTodayString();
  const [startDate, setStartDate] = useState<string>(today);
  const [endDate, setEndDate] = useState<string>(today);
  const [summary, setSummary] = useState<ReportSummaryData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = useCallback(async () => {
    if (!token) {
      setError('Staff authentication required.');
      return;
    }

    if (!startDate || !endDate) {
      setError('Please select both start date and end date.');
      return;
    }

    if (startDate > endDate) {
      setError('Start date must be on or before end date.');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const params = new URLSearchParams({ startDate, endDate });
      const res = await fetch(`/api/reports/summary?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data?.error?.message || 'Failed to load occupancy report.');
        setSummary(null);
        return;
      }

      setSummary(data.summary);
    } catch {
      setError('Unable to reach reporting service. Please try again.');
      setSummary(null);
    } finally {
      setIsLoading(false);
    }
  }, [token, startDate, endDate]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const totalChannelCount = summary
    ? summary.byChannel.ONLINE + summary.byChannel.WALK_IN
    : 0;
  const onlinePercent =
    totalChannelCount > 0 && summary
      ? Math.round((summary.byChannel.ONLINE / totalChannelCount) * 100)
      : 0;
  const walkInPercent =
    totalChannelCount > 0 && summary ? 100 - onlinePercent : 0;
  const maxPeakCount =
    summary && summary.peakSlots.length > 0
      ? Math.max(...summary.peakSlots.map((s) => s.bookedCount))
      : 1;

  return (
    <div className="space-y-6">
      {/* Date Range Filter Header */}
      <GlassCard className="p-5">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
              <BarChart3 className="h-4 w-4 text-purple-600" />
              <span>Occupancy &amp; Revenue Analytics</span>
            </div>
            <p className="text-xs text-slate-500">
              Aggregates confirmed bookings across active rooms (14 hourly slots/day, 10:00–24:00).
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label
                htmlFor="report-start-date"
                className="block text-[11px] font-semibold text-slate-600 mb-1"
              >
                Start Date
              </label>
              <div className="relative flex items-center">
                <Calendar className="h-3.5 w-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  id="report-start-date"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="rounded-xl border border-pink-200 bg-white/90 pl-8 pr-3 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-300"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="report-end-date"
                className="block text-[11px] font-semibold text-slate-600 mb-1"
              >
                End Date
              </label>
              <div className="relative flex items-center">
                <Calendar className="h-3.5 w-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  id="report-end-date"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="rounded-xl border border-pink-200 bg-white/90 pl-8 pr-3 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-purple-300"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={fetchSummary}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-pink-400 via-purple-400 to-sky-400 px-4 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95 transition-opacity disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>{isLoading ? 'Loading...' : 'Refresh Report'}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </GlassCard>

      {summary && (
        <>
          {/* KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <GlassCard className="p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Confirmed Bookings</span>
                <Users className="h-4 w-4 text-purple-500" />
              </div>
              <div className="mt-2 text-2xl font-extrabold text-slate-900">
                {summary.totalConfirmedBookings}
              </div>
              <p className="mt-1 text-[11px] text-slate-500">Excludes cancelled bookings</p>
            </GlassCard>

            <GlassCard className="p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Total Booked Hours</span>
                <Clock className="h-4 w-4 text-sky-500" />
              </div>
              <div className="mt-2 text-2xl font-extrabold text-slate-900">
                {summary.totalBookedHours} hrs
              </div>
              <p className="mt-1 text-[11px] text-slate-500">Across selected date range</p>
            </GlassCard>

            <GlassCard className="p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Total Revenue</span>
                <DollarSign className="h-4 w-4 text-emerald-500" />
              </div>
              <div className="mt-2 text-2xl font-extrabold text-slate-900">
                ฿{summary.totalRevenue.toLocaleString()}
              </div>
              <p className="mt-1 text-[11px] text-slate-500">Confirmed booking revenue</p>
            </GlassCard>

            <GlassCard className="p-4">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                <span>Occupancy Rate</span>
                <TrendingUp className="h-4 w-4 text-pink-500" />
              </div>
              <div className="mt-2 text-2xl font-extrabold text-slate-900">
                {summary.occupancyRatePercent.toFixed(2)}%
              </div>
              <p className="mt-1 text-[11px] text-slate-500">Of total active room-slots</p>
            </GlassCard>
          </div>

          {/* Channel Breakdown & Peak-Hour Distribution */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <GlassCard className="p-5">
              <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Channel Breakdown</h3>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                    <span>Online Bookings</span>
                    <span>
                      {summary.byChannel.ONLINE} ({onlinePercent}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-sky-400 to-purple-400"
                      style={{ width: `${onlinePercent}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                    <span>Walk-in Counter</span>
                    <span>
                      {summary.byChannel.WALK_IN} ({walkInPercent}%)
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-pink-400 to-amber-400"
                      style={{ width: `${walkInPercent}%` }}
                    />
                  </div>
                </div>
              </div>
              </div>
            </GlassCard>

            <GlassCard className="p-5">
              <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900">Peak-Hour Distribution</h3>
              {summary.peakSlots.length === 0 ? (
                <p className="text-xs text-slate-500 py-4 text-center">
                  No confirmed slot bookings in this date range.
                </p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {summary.peakSlots.map((slot) => {
                    const widthPct = Math.round((slot.bookedCount / maxPeakCount) * 100);
                    return (
                      <div key={slot.slotIndex} className="flex items-center gap-3 text-xs">
                        <span className="w-24 font-mono text-slate-700 shrink-0">
                          {formatSlotLabel(slot.slotIndex)}
                        </span>
                        <div className="flex-1 h-2.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-purple-400 to-pink-400"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                        <span className="w-12 text-right font-bold text-slate-800">
                          {slot.bookedCount}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
              </div>
            </GlassCard>
          </div>

          {/* Per-Room Occupancy Table */}
          <GlassCard className="p-5">
            <h3 className="text-sm font-bold text-slate-900 mb-4">Per-Room Occupancy &amp; Revenue</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-pink-100 text-slate-500">
                    <th className="py-2.5 px-3 font-semibold">Room</th>
                    <th className="py-2.5 px-3 font-semibold">Tier</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Booked Hours</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Revenue</th>
                    <th className="py-2.5 px-3 font-semibold text-right">Occupancy %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-pink-50">
                  {summary.byRoom.map((room) => (
                    <tr key={room.roomId} className="hover:bg-pink-50/40 transition-colors">
                      <td className="py-2.5 px-3 font-bold text-slate-900">{room.roomNumber}</td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                            TIER_BADGE[room.type] || 'bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          {room.type}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right font-medium text-slate-700">
                        {room.bookedHours} hrs
                      </td>
                      <td className="py-2.5 px-3 text-right font-semibold text-slate-900">
                        ฿{room.revenue.toLocaleString()}
                      </td>
                      <td className="py-2.5 px-3 text-right font-bold text-purple-700">
                        {room.occupancyRatePercent.toFixed(2)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        </>
      )}
    </div>
  );
};
