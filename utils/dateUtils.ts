// Simplified Ethiopian Date Conversion Logic
// Note: A full accurate conversion requires complex epoch calculations.
// This is a robust approximation for demonstration and UI purposes.

const EC_MONTHS = [
  "Meskerem", "Tikimt", "Hidar", "Tahsas", "Tir", "Yekatit",
  "Megabit", "Miyazia", "Ginbot", "Sene", "Hamle", "Nehase", "Pagume"
];

const GC_MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

export const ETHIOPIAN_HOLIDAYS = [
  { name: "Enkutatash (New Year)", date: "01-01", type: "national" },
  { name: "Meskel (Finding of the True Cross)", date: "01-17", type: "religious" },
  { name: "Genna (Christmas)", date: "04-29", type: "religious" },
  { name: "Timkat (Epiphany)", date: "05-11", type: "religious" },
  { name: "Adwa Victory Day", date: "06-23", type: "national" },
  { name: "Siklet (Good Friday)", date: "08-14", type: "religious" }, // Varies, but demo fixed
  { name: "Fasika (Easter)", date: "08-16", type: "religious" }, // Varies
  { name: "Labor Day", date: "08-23", type: "national" },
  { name: "Patriots' Victory Day", date: "08-27", type: "national" },
  { name: "Downfall of the Derg", date: "09-20", type: "national" },
];

// Helper to determine if a GC year is a leap year
const isLeapGC = (year: number) => (year % 4 === 0 && year % 100 !== 0) || (year % 400 === 0);

export const toEthiopianDate = (date: Date): { day: number; month: number; year: number; monthName: string } => {
  try {
    const formatter = new Intl.DateTimeFormat('en-US-u-ca-ethioaa', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric'
    });
    const parts = formatter.formatToParts(date);
    const dayPart = parts.find(p => p.type === 'day')?.value;
    const monthPart = parts.find(p => p.type === 'month')?.value;
    const yearPart = parts.find(p => p.type === 'year')?.value;

    if (dayPart && monthPart && yearPart) {
      const mIndex = parseInt(monthPart) - 1;
      return {
        day: parseInt(dayPart),
        month: parseInt(monthPart),
        year: parseInt(yearPart),
        monthName: EC_MONTHS[mIndex] || 'Unknown'
      };
    }
  } catch (e) {
    console.warn("Intl API not supporting ethioaa, falling back to simple mock");
  }

  // Fallback logic using simple offset
  const gcYear = date.getFullYear();
  const gcMonth = date.getMonth();
  const gcDay = date.getDate();
  const newYearDay = isLeapGC(gcYear + 1) ? 12 : 11;
  let ecYear = gcYear - 8;
  if (gcMonth > 8 || (gcMonth === 8 && gcDay >= newYearDay)) ecYear += 1;

  return {
    day: gcDay, // Approximation
    month: gcMonth + 1, // Approximation
    year: ecYear,
    monthName: EC_MONTHS[gcMonth] // Approximation
  };
};

export const formatDisplayDate = (isoString: string, type: 'GC' | 'EC'): string => {
  const date = new Date(isoString);
  if (type === 'GC') {
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  } else {
    const ecDate = toEthiopianDate(date);
    return `${ecDate.monthName} ${ecDate.day}, ${ecDate.year}`;
  }
};

export const getHolidayForDate = (date: Date) => {
  const ec = toEthiopianDate(date);
  const dateStr = `${ec.month.toString().padStart(2, '0')}-${ec.day.toString().padStart(2, '0')}`;
  return ETHIOPIAN_HOLIDAYS.find(h => h.date === dateStr);
};

export const getMonthName = (monthIndex: number, type: 'GC' | 'EC') => {
  if (type === 'GC') return GC_MONTHS[monthIndex];
  return EC_MONTHS[monthIndex];
}

export const getGreeting = (name: string) => {
  const hour = new Date().getHours();
  if (hour < 12) return `Good Morning, ${name}`;
  if (hour < 18) return `Good Afternoon, ${name}`;
  return `Good Evening, ${name}`;
}
