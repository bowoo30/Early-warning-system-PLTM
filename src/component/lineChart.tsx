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

interface GeneratorData {
    id: number;
    created_at: string;
    device_name: string;
    gen_p: number;
}

interface LineData {
    id: number;
    created_at: string;
    line_p: number;
}

interface Waterdebit {
    id: number;
    created_at: string;
    device_name: string;
    water_debit: number;
}

interface MergedData {
    time: string;
    generator_unit_1?: number;
    generator_unit_2?: number;
    line_p?: number;
    water_debit?: number;
}

const DatePickerFetch = () => {
    const [selectedDate, setSelectedDate] = useState<Date | null>(new Date('2025-06-10'));
    const [mergedData, setMergedData] = useState<MergedData[]>([]);
    const [error, setError] = useState<string | null>(null);
    const datePickerRef = useRef<DatePicker>(null);

    useEffect(() => {
        const fetchData = async () => {
            if (!selectedDate) {
                setError('Please select a valid date.');
                setMergedData([]);
                return;
            }

            const formattedDate = selectedDate.toISOString().split('T')[0];

            try {
                const [dataRes, lineRes, waterRes] = await Promise.all([
                    fetch(`/api/generator/time?date=${formattedDate}`, { next: { revalidate: 60 } }),
                    fetch(`/api/line?date=${formattedDate}`, { next: { revalidate: 60 } }),
                    fetch(`/api/waterlevel/time?date=${formattedDate}`, { next: { revalidate: 60 } })

                ]);

                const [dataText, lineText, waterText] = await Promise.all([
                    dataRes.text(),
                    lineRes.text(),
                    waterRes.text()
                ]);

                if (!dataRes.ok) throw new Error(dataText || `Data fetch error`);
                if (!lineRes.ok) throw new Error(lineText || `Line fetch error`);
                if (!waterRes.ok) throw new Error(waterText || `Waterdebit fetch error`);

                const dataResult = JSON.parse(dataText);
                const lineResult = JSON.parse(lineText);
                const waterResult = JSON.parse(waterText);

                const generatorData: GeneratorData[] = dataResult.data || [];
                const lineData: LineData[] = lineResult.data || [];
                const waterDat: Waterdebit[] = waterResult.data || [];

                const map = new Map<string, MergedData>();

                generatorData.forEach(item => {
                    const time = new Date(item.created_at).toLocaleTimeString();
                    if (!map.has(time)) map.set(time, { time });

                    const entry = map.get(time)!;
                    if (item.device_name === 'GENERATOR_UNIT_1') {
                        entry.generator_unit_1 = item.gen_p / 1000;
                    } else if (item.device_name === 'GENERATOR_UNIT_2') {
                        entry.generator_unit_2 = item.gen_p / 1000;
                    }
                });

                lineData.forEach(item => {
                    const time = new Date(item.created_at).toLocaleTimeString();
                    if (!map.has(time)) map.set(time, { time });

                    map.get(time)!.line_p = item.line_p / 1000;
                });


                waterDat.forEach(item => {
                    const time = new Date(item.created_at).toLocaleTimeString();
                    if (!map.has(time)) map.set(time, { time });

                    const entry = map.get(time)!;
                    if (item.device_name === 'Waterlevel_Tailrace2') {
                        entry.water_debit = item.water_debit;
                    }
                });

                const combined = Array.from(map.values()).sort((a, b) =>
                    new Date('1970/01/01 ' + a.time).getTime() - new Date('1970/01/01 ' + b.time).getTime()
                );

                setMergedData(combined);
                setError(null);
            } catch (err: any) {
                console.error('Error fetching data:', err.message);
                setError(err.message || 'Failed to load data.');
                setMergedData([]);
            }
        };

        const debounceFetch = setTimeout(fetchData, 300);
        return () => clearTimeout(debounceFetch);
    }, [selectedDate]);


    // console.log(mergedData);


    return (
        <div className="px-5 py-1.5 bg-white rounded-2xl border border-gray-200 flex flex-col w-full h-[265px]">
            <div className="relative mb-4">
                <h3 className="text-lg font-light mb-2 text-center">Trend</h3>
                <div className="absolute top-0 left-0 flex items-center gap-2">
                    <button
                        onClick={() => datePickerRef.current?.setOpen(true)}
                        className="flex text-xs items-center gap-2 border px-2 py-1 rounded shadow-sm hover:bg-gray-100"
                    >
                        <FiCalendar size={14} />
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

            <div className="-ml-10">
                {mergedData.length > 0 && (
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={mergedData}>
                            <XAxis
                                dataKey="time"
                                tickLine={false}
                                tickFormatter={(value: string) => {
                                    const [hourStr] = value.split(':');
                                    const hour = parseInt(hourStr, 10);
                                    return hour % 2 !== 0 ? `${hourStr}:00` : '';
                                }}
                            />
                            <YAxis />
                            <Tooltip formatter={(value: any) => parseFloat(value).toFixed(2)} />
                            <Legend
                                content={({ payload }) => (
                                    <div className="w-full flex justify-center items-center mt-2">
                                        {payload?.map((entry, index) => (
                                            <div key={`item-${index}`} className="mx-2 text-sm flex items-center gap-1">
                                                <span style={{ color: entry.color, fontSize: '16px' }}>●</span>
                                                <span style={{ fontSize: '12px' }}>{entry.value}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            />


                            <Line
                                type="monotone"
                                dataKey="generator_unit_1"
                                name="Generator Unit 1"
                                stroke="#8884d8"
                                strokeWidth={2}
                                dot={false}
                                connectNulls
                            />
                            <Line
                                type="monotone"
                                dataKey="generator_unit_2"
                                name="Generator Unit 2"
                                stroke="#82ca9d"
                                strokeWidth={2}
                                dot={false}
                                connectNulls
                            />
                            <Line
                                type="monotone"
                                dataKey="line_p"
                                name="Line Power"
                                stroke="#ff7300"
                                strokeWidth={2}
                                dot={false}
                                connectNulls
                            />
                            <Line
                                type="monotone"
                                dataKey="water_debit"
                                name="Water Debit"
                                stroke="#00C49F"
                                strokeWidth={2}
                                dot={false}
                                connectNulls
                            />

                        </LineChart>
                    </ResponsiveContainer>
                )}
                {error && <p className="text-red-500 text-sm text-center mt-4">{error}</p>}
            </div>
        </div>
    );
};

export default DatePickerFetch;
