import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../theme';
import { HolidaysService, Holiday } from '../services/holidaysService';

interface CalendarWidgetProps {
  events: Array<{ event_date: string }>;
  occasions?: Array<{ date: string; is_recurring: boolean }>;
  onDateSelect: (date: string) => void;
  onDateLongPress?: (date: string) => void;
}

export const CalendarWidget: React.FC<CalendarWidgetProps> = ({ 
  events, 
  occasions = [], 
  onDateSelect,
  onDateLongPress 
}) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Add days of the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(i);
    }
    
    return days;
  };

  const hasEventOnDate = (day: number) => {
    if (!day) return false;
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const dateToCheck = new Date(year, month, day);
    
    return events.some(event => {
      const eventDate = new Date(event.event_date);
      return (
        eventDate.getDate() === dateToCheck.getDate() &&
        eventDate.getMonth() === dateToCheck.getMonth() &&
        eventDate.getFullYear() === dateToCheck.getFullYear()
      );
    });
  };

  const hasOccasionOnDate = (day: number) => {
    if (!day) return false;
    const month = currentDate.getMonth();
    
    return occasions.some(occasion => {
      if (!occasion.is_recurring) {
        const occasionDate = new Date(occasion.date);
        return (
          occasionDate.getDate() === day &&
          occasionDate.getMonth() === month &&
          occasionDate.getFullYear() === currentDate.getFullYear()
        );
      } else {
        // For recurring, just check MM-DD format
        const [occMonth, occDay] = occasion.date.split('-').map(Number);
        return occMonth === month + 1 && occDay === day;
      }
    });
  };

  const getHolidayForDate = (day: number): Holiday | null => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const holidays = HolidaysService.getHolidaysForDate(date);
    return holidays.length > 0 ? holidays[0] : null;
  };

  const handlePreviousMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const handleDayPress = (day: number) => {
    if (day) {
      const selectedDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        day
      );
      onDateSelect(selectedDate.toISOString());
    }
  };

  const handleDayLongPress = (day: number) => {
    if (day && onDateLongPress) {
      const selectedDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth(),
        day
      );
      onDateLongPress(selectedDate.toISOString());
    }
  };

  const days = getDaysInMonth(currentDate);
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const isToday = (day: number) => {
    if (!day) return false;
    const today = new Date();
    return (
      day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
    );
  };

  return (
    <View style={styles.container}>
      {/* Month/Year Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handlePreviousMonth} style={styles.navButton}>
          <Ionicons name="chevron-back" size={24} color={theme.colors.primary[500]} />
        </TouchableOpacity>
        
        <Text style={styles.monthYear}>
          {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
        </Text>
        
        <TouchableOpacity onPress={handleNextMonth} style={styles.navButton}>
          <Ionicons name="chevron-forward" size={24} color={theme.colors.primary[500]} />
        </TouchableOpacity>
      </View>

      {/* Week Days */}
      <View style={styles.weekDays}>
        {weekDays.map((day) => (
          <Text key={day} style={styles.weekDay}>
            {day}
          </Text>
        ))}
      </View>

      {/* Calendar Days */}
      <View style={styles.daysGrid}>
        {days.map((day, index) => {
          const hasEvent = hasEventOnDate(day);
          const hasOccasion = hasOccasionOnDate(day);
          const holiday = getHolidayForDate(day);
          const isTodayDate = isToday(day);
          
          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.dayCell,
                !day && styles.emptyCell,
                isTodayDate && styles.todayCell,
                (hasEvent || hasOccasion || holiday) && styles.specialDayCell,
              ]}
              onPress={() => handleDayPress(day!)}
              onLongPress={() => handleDayLongPress(day!)}
              disabled={!day}
            >
              {day && (
                <>
                  <Text style={[
                    styles.dayText,
                    isTodayDate && styles.todayText,
                    (hasEvent || hasOccasion || holiday) && styles.specialDayText,
                  ]}>
                    {day}
                  </Text>
                  {holiday && (
                    <Text style={[
                      styles.holidayLabel,
                      { color: HolidaysService.getHolidayColor(holiday.type as any) },
                    ]} numberOfLines={1}>
                      {holiday.name}
                    </Text>
                  )}
                  <View style={styles.indicators}>
                    {hasEvent && (
                      <View style={[styles.eventIndicator, styles.eventDot]} />
                    )}
                    {hasOccasion && (
                      <View style={[styles.eventIndicator, styles.occasionDot]} />
                    )}
                    {holiday && (
                      <View style={[
                        styles.eventIndicator,
                        styles.holidayDot,
                        { backgroundColor: HolidaysService.getHolidayColor(holiday.type as any) },
                      ]} />
                    )}
                  </View>
                </>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.eventDot]} />
          <Text style={styles.legendText}>Events</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, styles.occasionDot]} />
          <Text style={styles.legendText}>Occasions</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.legendDot, { backgroundColor: '#FF6B35' }]} />
          <Text style={styles.legendText}>Holidays</Text>
        </View>
      </View>
      <Text style={styles.legendHint}>Long press date to add occasion</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: theme.colors.white,
    borderRadius: theme.borderRadius.lg,
    padding: theme.spacing[4],
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing[4],
  },
  navButton: {
    padding: theme.spacing[2],
  },
  monthYear: {
    ...theme.typography.styles.h4,
    color: theme.colors.text.primary,
  },
  weekDays: {
    flexDirection: 'row',
    marginBottom: theme.spacing[3],
  },
  weekDay: {
    flex: 1,
    textAlign: 'center',
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    fontWeight: theme.typography.fontWeight.semibold,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  dayCell: {
    width: '14.28%', // 100% / 7 days
    aspectRatio: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing[2],
    paddingVertical: 2,
  },
  specialDayCell: {
    backgroundColor: theme.colors.primary[50],
    borderRadius: theme.borderRadius.md,
  },
  todayCell: {
    backgroundColor: theme.colors.primary[500],
    borderRadius: theme.borderRadius.md,
  },
  emptyCell: {
    opacity: 0,
  },
  dayText: {
    ...theme.typography.styles.body2,
    color: theme.colors.text.primary,
  },
  todayText: {
    color: theme.colors.white,
    fontWeight: theme.typography.fontWeight.bold,
  },
  specialDayText: {
    fontWeight: theme.typography.fontWeight.semibold,
  },
  indicators: {
    position: 'absolute',
    bottom: 4,
    flexDirection: 'row',
    gap: 3,
  },
  eventIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  eventDot: {
    backgroundColor: theme.colors.primary[500],
  },
  occasionDot: {
    backgroundColor: theme.colors.secondary[500],
  },
  holidayDot: {
    backgroundColor: '#FF6B35',
  },
  holidayLabel: {
    fontSize: 8,
    fontWeight: theme.typography.fontWeight.medium,
    marginTop: 2,
    textAlign: 'center',
    paddingHorizontal: 1,
  },
  legend: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    paddingTop: 12,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border.light,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  legendDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legendText: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    fontSize: 11,
  },
  legendHint: {
    ...theme.typography.styles.caption,
    color: theme.colors.text.secondary,
    fontSize: 10,
    fontStyle: 'italic',
    textAlign: 'center',
    width: '100%',
    marginTop: 4,
  },
});
