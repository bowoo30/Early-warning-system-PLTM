'use client';

import { useEffect, useRef, useState } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { FiCalendar } from 'react-icons/fi';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';

interface LineData {
    id: number;
    created_at: string;
    line_p: number;
}

const LinePage = () => {
    const [selectedDate, setSelectedDate] = useState<Date | null>(new Date('2025-01-07'));
    const [data, setData] = useState<LineData[]>([]);
    const [error, setError] = useState<string | null>(null);
    const datePickerRef = useRef<DatePicker>(null);

    useEffect(() => {
        const fetchData = async () => {
            if (!selectedDate) {
                setError('Please select a valid date.');
                setData([]);
                return;
            }

            const formattedDate = selectedDate.toISOString().split('T')[0];

            try {
                const response = await fetch(`/api/line?date=${formattedDate}`, {
                    next: { revalidate: 60 },
                });

                if (!response.ok) {
                    const text = await response.text();
                    throw new Error(text || `HTTP error! Status: ${response.status}`);
                }

                const result = await response.json();

                if (!result?.data) {
                    throw new Error('Empty response from server');
                }

                // Format waktu untuk X-Axis
                const formattedData = result.data.map((item: LineData) => ({
                    ...item,
                    time: new Date(item.created_at).toLocaleTimeString(),
                }));

                setData(formattedData);
                setError(null);
            } catch (err) {
                let message = 'Unknown error';
                if (err instanceof Error) message = err.message;
                else if (typeof err === 'string') message = err;

                console.error('Error fetching data:', message);
                setError(message || 'Failed to load data. Please try again.');
                setData([]);
            }
        };

        const debounceFetch = setTimeout(fetchData, 300);
        return () => clearTimeout(debounceFetch);
    }, [selectedDate]);

    return (
        <div className="p-4 bg-white rounded-2xl shadow-md min-h-[300px] flex flex-col">
            <div className="relative mb-4">
                <h3 className="text-lg font-semibold mb-2 text-center">Line Power Trend</h3>
                <div className="absolute top-0 left-0 flex items-center gap-2">
                    <button
                        onClick={() => datePickerRef.current?.setOpen(true)}
                        className="flex items-center gap-2 border px-3 py-1 rounded shadow-sm hover:bg-gray-100"
                        aria-label="Open date picker"
                    >
                        <FiCalendar size={20} />
                        <span>{selectedDate?.toLocaleDateString('id-ID') || 'Select a date'}</span>
                    </button>
                    <DatePicker
                        ref={datePickerRef}
                        selected={selectedDate}
                        onChange={(date: Date | null) => setSelectedDate(date)}
                        dateFormat="dd-MM-yyyy"
                        className="hidden"
                    />
                </div>
            </div>

            {data.length > 0 ? (
                <div className="text-center">
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={data}>
                            <XAxis
                                dataKey="time"
                                tickLine={false}
                                tickFormatter={(value: string) => {
                                    const [hourStr] = value.split(':');
                                    const hour = parseInt(hourStr, 10);
                                    return hour % 2 === 0 ? `${hourStr}:00` : '';
                                }}
                            />
                            <YAxis />
                            <Tooltip formatter={(value: any) => parseFloat(value).toFixed(2)} />
                            <Legend />
                            <Line
                                type="monotone"
                                dataKey="line_p"
                                name="Line Power"
                                stroke="#82ca9d"
                                strokeWidth={2}
                                dot={false}
                                connectNulls
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            ) : error ? (
                <div className="text-red-500 text-center mt-4">{error}</div>
            ) : (
                <div className="text-center text-gray-500 mt-4">Loading data...</div>
            )}
        </div>
    );
};

export default LinePage;
