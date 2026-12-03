import React, { useState, useEffect, useCallback } from 'react';
import {
  DoorOpen,
  Plus,
  Pencil,
  PowerOff,
  RotateCcw,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  X,
  Users
} from 'lucide-react';
import { GlassCard } from '../layout/GlassCard';
import { Room, RoomType } from '../../types/room';

interface StaffRoomManagementPanelProps {
  token: string | null;
  onRoomsChanged: () => void;
}

const DEFAULT_TIER_PRESETS: Record<RoomType, { capacity: number; hourlyRate: number }> = {
  SMALL: { capacity: 4, hourlyRate: 200 },
  MEDIUM: { capacity: 8, hourlyRate: 350 },
  LARGE: { capacity: 12, hourlyRate: 500 }
};

const TIER_BADGE: Record<RoomType, string> = {
  SMALL: 'bg-sky-50 text-sky-700 border-sky-200',
  MEDIUM: 'bg-purple-50 text-purple-700 border-purple-200',
  LARGE: 'bg-amber-50 text-amber-800 border-amber-200'
};

export const StaffRoomManagementPanel: React.FC<StaffRoomManagementPanelProps> = ({
  token,
  onRoomsChanged
}) => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [busyRoomId, setBusyRoomId] = useState<string | null>(null);

  // Modal state (Create vs Edit)
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const [roomNumber, setRoomNumber] = useState<string>('');
  const [roomType, setRoomType] = useState<RoomType>('SMALL');
  const [capacity, setCapacity] = useState<string>('4');
  const [hourlyRate, setHourlyRate] = useState<string>('200');
  const [description, setDescription] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const fetchAllRooms = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/rooms?includeInactive=true', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.rooms)) {
        setRooms(data.rooms);
      } else {
        setError(data.error?.message || 'Failed to load rooms.');
      }
    } catch {
      setError('Network error while loading room inventory.');
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    fetchAllRooms();
  }, [fetchAllRooms]);

  const openCreateModal = () => {
    setEditingRoom(null);
    setRoomNumber('');
    setRoomType('SMALL');
    setCapacity('4');
    setHourlyRate('200');
    setDescription('');
    setModalError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (room: Room) => {
    setEditingRoom(room);
    setRoomNumber(room.roomNumber);
    setRoomType(room.type);
    setCapacity(String(room.capacity));
    setHourlyRate(String(room.hourlyRate ?? DEFAULT_TIER_PRESETS[room.type].hourlyRate));
    setDescription(room.description || '');
    setModalError(null);
    setIsModalOpen(true);
  };

  const handleTypeChange = (nextType: RoomType) => {
    setRoomType(nextType);
    if (!editingRoom) {
      const preset = DEFAULT_TIER_PRESETS[nextType];
      setCapacity(String(preset.capacity));
      setHourlyRate(String(preset.hourlyRate));
    }
  };

  const handleSubmitModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    const parsedCapacity = Number(capacity);
    const parsedRate = Number(hourlyRate);

    if (!editingRoom && !roomNumber.trim()) {
      setModalError('Room number is required (e.g., S04, V01).');
      return;
    }
    if (!Number.isInteger(parsedCapacity) || parsedCapacity <= 0) {
      setModalError('Capacity must be a positive whole number.');
      return;
    }
    if (!Number.isInteger(parsedRate) || parsedRate <= 0) {
      setModalError('Hourly rate must be a positive whole number (THB).');
      return;
    }

    setIsSubmitting(true);
    setModalError(null);
    setSuccessMsg(null);

    try {
      const url = editingRoom ? `/api/rooms/${editingRoom.id}` : '/api/rooms';
      const method = editingRoom ? 'PATCH' : 'POST';
      const payload = editingRoom
        ? {
            capacity: parsedCapacity,
            hourlyRate: parsedRate,
            description: description.trim() || null
          }
        : {
            roomNumber: roomNumber.trim().toUpperCase(),
            type: roomType,
            capacity: parsedCapacity,
            hourlyRate: parsedRate,
            description: description.trim() || null
          };

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setIsModalOpen(false);
        setSuccessMsg(
          editingRoom
            ? `Updated room ${data.room.roomNumber} successfully.`
            : `Created room ${data.room.roomNumber} successfully.`
        );
        await fetchAllRooms();
        onRoomsChanged();
      } else {
        setModalError(data.error?.message || 'Failed to save room.');
      }
    } catch {
      setModalError('Network error while saving room.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeactivateRoom = async (room: Room) => {
    if (!token) return;
    setBusyRoomId(room.id);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/rooms/${room.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessMsg(
          `Room ${room.roomNumber} has been soft-deactivated (hidden from new bookings; historical records preserved).`
        );
        await fetchAllRooms();
        onRoomsChanged();
      } else {
        setError(data.error?.message || 'Failed to deactivate room.');
      }
    } catch {
      setError('Network error while deactivating room.');
    } finally {
      setBusyRoomId(null);
    }
  };

  const handleReactivateRoom = async (room: Room) => {
    if (!token) return;
    setBusyRoomId(room.id);
    setError(null);
    setSuccessMsg(null);
    try {
      const res = await fetch(`/api/rooms/${room.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ isActive: true })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSuccessMsg(`Room ${room.roomNumber} has been re-activated and is now bookable.`);
        await fetchAllRooms();
        onRoomsChanged();
      } else {
        setError(data.error?.message || 'Failed to re-activate room.');
      }
    } catch {
      setError('Network error while re-activating room.');
    } finally {
      setBusyRoomId(null);
    }
  };

  const activeCount = rooms.filter((r) => r.isActive).length;
  const inactiveCount = rooms.length - activeCount;

  return (
    <div className="space-y-5 animate-in fade-in duration-200">
      <GlassCard>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-pink-100/80">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-100 via-purple-100 to-sky-100 text-purple-700 border border-purple-200/60 shadow-xs">
              <DoorOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-slate-800 tracking-tight">
                Room Management (CRUD)
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                {activeCount} active · {inactiveCount} inactive — soft-deactivating hides rooms from new bookings while preserving booking history.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={fetchAllRooms}
              disabled={isLoading}
              className="flex items-center gap-1.5 rounded-full border border-pink-200/80 bg-white/80 px-3 py-2 text-xs font-bold text-purple-700 shadow-xs hover:bg-white transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-pink-400 via-purple-400 to-sky-400 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:opacity-95 transition-all cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Room</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/90 p-3.5 text-xs font-semibold text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="mt-4 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-3.5 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-pink-100/80 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="py-3 px-3">Room</th>
                <th className="py-3 px-3">Tier</th>
                <th className="py-3 px-3">Capacity</th>
                <th className="py-3 px-3">Rate (THB/hr)</th>
                <th className="py-3 px-3">Description</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-pink-100/60">
              {isLoading && rooms.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 font-medium">
                    Loading room fleet...
                  </td>
                </tr>
              ) : rooms.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 font-medium">
                    No rooms configured yet. Click &ldquo;Add Room&rdquo; to create one.
                  </td>
                </tr>
              ) : (
                rooms.map((room) => (
                  <tr
                    key={room.id}
                    className={`transition-colors ${
                      room.isActive ? 'hover:bg-pink-50/40' : 'bg-slate-50/70 opacity-75'
                    }`}
                  >
                    <td className="py-3 px-3 font-extrabold text-slate-800">{room.roomNumber}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                          TIER_BADGE[room.type]
                        }`}
                      >
                        {room.type}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-700">
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5 text-slate-400" />
                        {room.capacity} pax
                      </span>
                    </td>
                    <td className="py-3 px-3 font-bold text-purple-800">
                      ฿{(room.hourlyRate ?? DEFAULT_TIER_PRESETS[room.type].hourlyRate).toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-slate-600 max-w-xs truncate">
                      {room.description || <span className="text-slate-400 italic">—</span>}
                    </td>
                    <td className="py-3 px-3">
                      {room.isActive ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                          Active
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 border border-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-600">
                          Inactive
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(room)}
                          disabled={busyRoomId === room.id}
                          className="inline-flex items-center gap-1 rounded-xl border border-purple-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-purple-700 hover:bg-purple-50 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Pencil className="h-3 w-3" />
                          <span>Edit</span>
                        </button>
                        {room.isActive ? (
                          <button
                            type="button"
                            onClick={() => handleDeactivateRoom(room)}
                            disabled={busyRoomId === room.id}
                            className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <PowerOff className="h-3 w-3" />
                            <span>Deactivate</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleReactivateRoom(room)}
                            disabled={busyRoomId === room.id}
                            className="inline-flex items-center gap-1 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-[11px] font-bold text-emerald-700 hover:bg-emerald-100 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <RotateCcw className="h-3 w-3" />
                            <span>Re-activate</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </GlassCard>

      {/* Create / Edit Room Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-3xl border border-pink-200/80 bg-white/95 p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-pink-100">
              <h3 className="text-base font-extrabold text-slate-900">
                {editingRoom ? `Edit Room ${editingRoom.roomNumber}` : 'Add New Karaoke Room'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-full p-1 text-slate-400 hover:bg-pink-50 hover:text-slate-700 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitModal} className="mt-4 space-y-4">
              {modalError && (
                <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{modalError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Room Number
                </label>
                <input
                  type="text"
                  value={roomNumber}
                  onChange={(e) => setRoomNumber(e.target.value)}
                  disabled={Boolean(editingRoom)}
                  placeholder="e.g., S04, M04, L04"
                  maxLength={20}
                  required
                  className="w-full rounded-xl border border-pink-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 focus:border-purple-400 focus:outline-none disabled:bg-slate-100 disabled:text-slate-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tier</label>
                  <select
                    value={roomType}
                    onChange={(e) => handleTypeChange(e.target.value as RoomType)}
                    disabled={Boolean(editingRoom)}
                    className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-purple-400 focus:outline-none disabled:bg-slate-100 disabled:text-slate-500"
                  >
                    <option value="SMALL">SMALL</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="LARGE">LARGE</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Capacity (pax)
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={capacity}
                    onChange={(e) => setCapacity(e.target.value)}
                    required
                    className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-purple-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Rate (THB/hr)
                  </label>
                  <input
                    type="number"
                    min={1}
                    step={1}
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(e.target.value)}
                    required
                    className="w-full rounded-xl border border-pink-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 focus:border-purple-400 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Description (optional)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Room features, acoustics, seating layout..."
                  className="w-full rounded-xl border border-pink-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-gradient-to-r from-pink-400 via-purple-400 to-sky-400 px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:opacity-95 cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting
                    ? 'Saving...'
                    : editingRoom
                    ? 'Save Changes'
                    : 'Create Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
