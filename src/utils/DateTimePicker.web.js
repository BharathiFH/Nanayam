/**
 * Web shim for @react-native-community/datetimepicker
 * Uses HTML5 date input on web
 */
import React, { useState, useEffect, useRef } from 'react';
import { View } from 'react-native';

const DateTimePicker = ({ value, mode, display, onChange, maximumDate, minimumDate, ...props }) => {
  const [dateValue, setDateValue] = useState(value || new Date());
  const inputRef = useRef(null);

  useEffect(() => {
    setDateValue(value || new Date());
  }, [value]);

  useEffect(() => {
    if (inputRef.current && mode === 'date') {
      const input = inputRef.current;
      const handleChange = (event) => {
        const inputValue = event.target.value;
        if (inputValue) {
          const newDate = new Date(inputValue);
          if (onChange) {
            onChange(
              {
                type: 'set',
                nativeEvent: {
                  timestamp: newDate.getTime(),
                },
              },
              newDate
            );
          }
          setDateValue(newDate);
        }
      };
      input.addEventListener('change', handleChange);
      return () => input.removeEventListener('change', handleChange);
    }
  }, [mode, onChange]);

  const formatDateForInput = (date) => {
    if (!date) return '';
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const formatTimeForInput = (date) => {
    if (!date) return '';
    const d = new Date(date);
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  if (mode === 'date') {
    return (
      <View>
        <input
          ref={inputRef}
          type="date"
          value={formatDateForInput(dateValue)}
          max={maximumDate ? formatDateForInput(maximumDate) : undefined}
          min={minimumDate ? formatDateForInput(minimumDate) : undefined}
          onChange={(e) => {
            const inputValue = e.target.value;
            if (inputValue) {
              const newDate = new Date(inputValue);
              if (onChange) {
                onChange(
                  {
                    type: 'set',
                    nativeEvent: {
                      timestamp: newDate.getTime(),
                    },
                  },
                  newDate
                );
              }
              setDateValue(newDate);
            }
          }}
          style={{
            width: '100%',
            padding: '8px',
            fontSize: '16px',
            border: '1px solid #ccc',
            borderRadius: '4px',
            fontFamily: 'inherit',
          }}
        />
      </View>
    );
  }

  if (mode === 'time') {
    return (
      <View>
        <input
          type="time"
          value={formatTimeForInput(dateValue)}
          onChange={(e) => {
            const inputValue = e.target.value;
            if (inputValue) {
              const [hours, minutes] = inputValue.split(':').map(Number);
              const newDate = new Date(dateValue);
              newDate.setHours(hours, minutes);
              if (onChange) {
                onChange(
                  {
                    type: 'set',
                    nativeEvent: {
                      timestamp: newDate.getTime(),
                    },
                  },
                  newDate
                );
              }
              setDateValue(newDate);
            }
          }}
          style={{
            width: '100%',
            padding: '8px',
            fontSize: '16px',
            border: '1px solid #ccc',
            borderRadius: '4px',
            fontFamily: 'inherit',
          }}
        />
      </View>
    );
  }

  return null;
};

export default DateTimePicker;
