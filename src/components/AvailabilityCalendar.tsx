import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, CalendarDays, Loader2 } from 'lucide-react';

interface AvailabilityCalendarProps {
  villaName: string;
  checkInDate: string;
  nights: number;
  bookedDates: string[];
  loading: boolean;
  onSelectCheckIn: (dateStr: string) => void;
}

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const WEEKDAY_HEADERS = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

function toDateKey(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function getTodayKey(): string {
  const now = new Date();
  return toDateKey(now.getFullYear(), now.getMonth(), now.getDate());
}

export function AvailabilityCalendar({
  villaName,
  checkInDate,
  nights,
  bookedDates,
  loading,
  onSelectCheckIn,
}: AvailabilityCalendarProps) {
  const now = new Date();
  const minYear = now.getFullYear();
  const minMonth = now.getMonth();

  const [viewYear, setViewYear] = useState<number>(() => {
    if (checkInDate && /^\d{4}-\d{2}-\d{2}$/.test(checkInDate)) {
      return Number(checkInDate.slice(0, 4));
    }
    return minYear;
  });
  const [viewMonth, setViewMonth] = useState<number>(() => {
    if (checkInDate && /^\d{4}-\d{2}-\d{2}$/.test(checkInDate)) {
      return Number(checkInDate.slice(5, 7)) - 1;
    }
    return minMonth;
  });

  const todayKey = getTodayKey();
  const bookedSet = useMemo(() => new Set(bookedDates), [bookedDates]);

  const selectedDatesSet = useMemo(() => {
    const set = new Set<string>();
    if (!checkInDate || !/^\d{4}-\d{2}-\d{2}$/.test(checkInDate)) return set;
    const [y, m, d] = checkInDate.split('-').map(Number);
    for (let i = 0; i < nights; i += 1) {
      const dt = new Date(Date.UTC(y, m - 1, d + i));
      set.add(dt.toISOString().slice(0, 10));
    }
    return set;
  }, [checkInDate, nights]);

  const canGoPrev = viewYear > minYear || (viewYear === minYear && viewMonth > minMonth);

  const handlePrevMonth = () => {
    if (!canGoPrev) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const firstDayUtc = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
  const mondayFirstOffset = (firstDayUtc + 6) % 7;
  const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();

  const cells: Array<{ day: number; key: string; isWeekend: boolean } | null> = [];
  for (let i = 0; i < mondayFirstOffset; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const key = toDateKey(viewYear, viewMonth, day);
    const utcDay = new Date(Date.UTC(viewYear, viewMonth, day)).getUTCDay();
    cells.push({
      day,
      key,
      isWeekend: utcDay === 5 || utcDay === 6,
    });
  }

  return (
    <div className="rounded-2xl border border-[#1E4631]/15 bg-[#F4F8F4]/70 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1E4631]">
          <CalendarDays className="h-4 w-4 text-[#3B7A57]" />
          <span>Kalender Ketersediaan · {villaName}</span>
          {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-[#3B7A57]" />}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            disabled={!canGoPrev}
            aria-label="Bulan sebelumnya"
            className="rounded-lg border border-[#1E4631]/15 bg-white p-1.5 text-[#1E4631] transition hover:bg-[#E8F0E7] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <span className="min-w-[116px] text-center text-xs font-bold text-[#1E4631]">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </span>
          <button
            type="button"
            onClick={handleNextMonth}
            aria-label="Bulan berikutnya"
            className="rounded-lg border border-[#1E4631]/15 bg-white p-1.5 text-[#1E4631] transition hover:bg-[#E8F0E7]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center">
        {WEEKDAY_HEADERS.map((hdr) => (
          <div
            key={hdr}
            className="py-1 text-[10px] font-semibold tracking-wider text-[#3B7A57] uppercase"
          >
            {hdr}
          </div>
        ))}

        {cells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} className="h-9" />;
          }

          const isPast = cell.key < todayKey;
          const isBooked = bookedSet.has(cell.key);
          const isSelected = selectedDatesSet.has(cell.key);
          const isDisabled = isPast || isBooked;

          return (
            <button
              key={cell.key}
              type="button"
              disabled={isDisabled}
              onClick={() => onSelectCheckIn(cell.key)}
              title={
                isBooked
                  ? 'Sudah terisi (Penuh)'
                  : cell.isWeekend
                    ? 'Tarif Weekend (Jum–Sab)'
                    : 'Tarif Weekday'
              }
              className={`relative flex h-9 flex-col items-center justify-center rounded-lg text-xs font-semibold transition ${
                isBooked
                  ? 'cursor-not-allowed bg-red-50 text-red-400 line-through'
                  : isPast
                    ? 'cursor-not-allowed text-[#1A2B22]/25'
                    : isSelected
                      ? 'bg-[#1E4631] text-white shadow-sm'
                      : 'bg-white text-[#1A2B22] hover:bg-[#E8F0E7] hover:text-[#1E4631]'
              }`}
            >
              <span>{cell.day}</span>
              {cell.isWeekend && !isPast && !isBooked && (
                <span
                  className={`h-1 w-1 rounded-full ${
                    isSelected ? 'bg-[#E8B86D]' : 'bg-[#D49B4B]'
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-[#1E4631]/10 pt-2.5 text-[11px] text-[#1A2B22]/70">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-[#1E4631]" />
          Terpilih
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm border border-red-200 bg-red-50" />
          Terisi (Penuh)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[#D49B4B]" />
          Malam Weekend (Jum–Sab)
        </span>
      </div>
    </div>
  );
}
