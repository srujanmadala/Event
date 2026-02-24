import { supabase } from '../../lib/supabase';

export interface Holiday {
  id?: string;
  date: string; // YYYY-MM-DD or MM-DD for recurring
  name: string;
  type: 'national' | 'religious' | 'festival' | 'observance' | 'cultural';
  is_recurring: boolean;
  country?: string;
  region?: string;
  description?: string;
}

export class HolidaysService {
  // Comprehensive list of holidays and festivals (primarily India)
  private static readonly DEFAULT_HOLIDAYS: Omit<Holiday, 'id'>[] = [
    // National Holidays - India
    { date: '01-26', name: 'Republic Day', type: 'national', is_recurring: true, country: 'IN' },
    { date: '08-15', name: 'Independence Day', type: 'national', is_recurring: true, country: 'IN' },
    { date: '10-02', name: 'Gandhi Jayanti', type: 'national', is_recurring: true, country: 'IN' },
    
    // Major Festivals - Hindu
    { date: '03-14', name: 'Holi', type: 'festival', is_recurring: true, country: 'IN' },
    { date: '11-01', name: 'Diwali', type: 'festival', is_recurring: true, country: 'IN' },
    { date: '08-19', name: 'Janmashtami', type: 'religious', is_recurring: true, country: 'IN' },
    { date: '09-05', name: 'Ganesh Chaturthi', type: 'festival', is_recurring: true, country: 'IN' },
    { date: '10-12', name: 'Dussehra', type: 'festival', is_recurring: true, country: 'IN' },
    { date: '03-08', name: 'Maha Shivaratri', type: 'religious', is_recurring: true, country: 'IN' },
    { date: '04-06', name: 'Ram Navami', type: 'religious', is_recurring: true, country: 'IN' },
    
    // Muslim Festivals (Note: These dates vary by lunar calendar, these are approximate)
    { date: '04-11', name: 'Eid ul-Fitr', type: 'religious', is_recurring: true, country: 'IN' },
    { date: '06-17', name: 'Eid ul-Adha', type: 'religious', is_recurring: true, country: 'IN' },
    { date: '09-16', name: 'Muharram', type: 'religious', is_recurring: true, country: 'IN' },
    
    // Christian Festivals
    { date: '12-25', name: 'Christmas', type: 'religious', is_recurring: true, country: 'IN' },
    { date: '04-18', name: 'Good Friday', type: 'religious', is_recurring: true, country: 'IN' },
    { date: '04-20', name: 'Easter Sunday', type: 'religious', is_recurring: true, country: 'IN' },
    
    // Sikh Festivals
    { date: '11-15', name: 'Guru Nanak Jayanti', type: 'religious', is_recurring: true, country: 'IN' },
    { date: '01-13', name: 'Lohri', type: 'festival', is_recurring: true, country: 'IN' },
    
    // Cultural & Seasonal
    { date: '01-14', name: 'Makar Sankranti', type: 'cultural', is_recurring: true, country: 'IN' },
    { date: '04-13', name: 'Baisakhi', type: 'cultural', is_recurring: true, country: 'IN' },
    { date: '04-14', name: 'Puthandu (Tamil New Year)', type: 'cultural', is_recurring: true, country: 'IN', region: 'Tamil Nadu' },
    { date: '04-15', name: 'Pohela Boishakh (Bengali New Year)', type: 'cultural', is_recurring: true, country: 'IN', region: 'West Bengal' },
    { date: '08-26', name: 'Onam', type: 'cultural', is_recurring: true, country: 'IN', region: 'Kerala' },
    { date: '10-24', name: 'Karva Chauth', type: 'cultural', is_recurring: true, country: 'IN' },
    
    // International Days
    { date: '01-01', name: 'New Year\'s Day', type: 'observance', is_recurring: true },
    { date: '02-14', name: 'Valentine\'s Day', type: 'observance', is_recurring: true },
    { date: '03-08', name: 'Women\'s Day', type: 'observance', is_recurring: true },
    { date: '05-01', name: 'Labour Day', type: 'observance', is_recurring: true },
    { date: '05-12', name: 'Mother\'s Day', type: 'observance', is_recurring: true },
    { date: '06-16', name: 'Father\'s Day', type: 'observance', is_recurring: true },
    { date: '10-31', name: 'Halloween', type: 'observance', is_recurring: true },
    { date: '11-14', name: 'Children\'s Day', type: 'observance', is_recurring: true, country: 'IN' },
    { date: '12-31', name: 'New Year\'s Eve', type: 'observance', is_recurring: true },
  ];

  // Get holidays for a specific month and year
  static getHolidaysForMonth(year: number, month: number): Holiday[] {
    const monthStr = String(month).padStart(2, '0');
    
    return this.DEFAULT_HOLIDAYS
      .filter(holiday => {
        const [holidayMonth] = holiday.date.split('-');
        return holidayMonth === monthStr;
      })
      .map((holiday, index) => ({
        ...holiday,
        id: `holiday-${index}`,
        date: holiday.is_recurring 
          ? `${year}-${holiday.date}` 
          : holiday.date,
      }));
  }

  // Get all holidays for a year
  static getHolidaysForYear(year: number): Holiday[] {
    return this.DEFAULT_HOLIDAYS.map((holiday, index) => ({
      ...holiday,
      id: `holiday-${index}`,
      date: holiday.is_recurring 
        ? `${year}-${holiday.date}` 
        : holiday.date,
    }));
  }

  // Get holidays for a specific date
  static getHolidaysForDate(date: Date): Holiday[] {
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const dateStr = `${month}-${day}`;
    
    return this.DEFAULT_HOLIDAYS
      .filter(holiday => {
        if (holiday.is_recurring) {
          return holiday.date === dateStr;
        }
        return holiday.date === `${date.getFullYear()}-${dateStr}`;
      })
      .map((holiday, index) => ({
        ...holiday,
        id: `holiday-${index}`,
        date: `${date.getFullYear()}-${dateStr}`,
      }));
  }

  // Check if a date is a holiday
  static isHoliday(date: Date): boolean {
    return this.getHolidaysForDate(date).length > 0;
  }

  // Get holiday name for a date
  static getHolidayName(date: Date): string | null {
    const holidays = this.getHolidaysForDate(date);
    return holidays.length > 0 ? holidays[0].name : null;
  }

  // Get holiday color based on type
  static getHolidayColor(type: Holiday['type']): string {
    switch (type) {
      case 'national':
        return '#FF6B35'; // Orange for national holidays
      case 'religious':
        return '#9B59B6'; // Purple for religious festivals
      case 'festival':
        return '#E74C3C'; // Red for festivals
      case 'cultural':
        return '#3498DB'; // Blue for cultural events
      case 'observance':
        return '#95A5A6'; // Gray for observances
      default:
        return '#BDC3C7';
    }
  }

  // Sync holidays to database (optional - for future use)
  static async syncHolidaysToDatabase(userId: string, year: number): Promise<void> {
    try {
      const holidays = this.getHolidaysForYear(year);
      
      // Check if holidays table exists and store user preferences
      // This is optional and can be implemented later for custom holidays
      console.log('Holidays ready for year:', year, holidays.length);
    } catch (error) {
      console.error('Error syncing holidays:', error);
    }
  }

  // Add custom holiday
  static async addCustomHoliday(userId: string, holiday: Omit<Holiday, 'id'>): Promise<Holiday | null> {
    try {
      const { data, error } = await supabase
        .from('custom_holidays')
        .insert([{
          user_id: userId,
          ...holiday,
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error adding custom holiday:', error);
      return null;
    }
  }

  // Get user's custom holidays
  static async getUserCustomHolidays(userId: string): Promise<Holiday[]> {
    try {
      const { data, error } = await supabase
        .from('custom_holidays')
        .select('*')
        .eq('user_id', userId);

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching custom holidays:', error);
      return [];
    }
  }
}
