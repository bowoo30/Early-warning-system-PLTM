'use client';

import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#0088FE', '#FF8042']; // Warna untuk actual dan sisa

const AlarmList = () => {
    const [linePower, setLinePower] = useState<number>(0);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch('/api/line/latest');
                const data = await res.json();
                const power = data.line_p / 1000; // Ubah ke MW
                setLinePower(power);
            } catch (err) {
                console.error('Failed to fetch line data');
            }
        };

        fetchData();
    }, []);

    const pieData = [
        { name: 'Actual (Line)', value: linePower },
        { name: 'Capacity', value: Math.max(10 - linePower, 0) },
    ];
    // console.log('pieData', linePower);
    

    return (
        <div className=" bg-white px-5 py-2 rounded-md shadow-md mt-4">
            <h3 className="text-center font-medium mb-2 text-gray-800">Clustering K-Means</h3>
            <ResponsiveContainer width="100%" height={250} className="mx-auto">
                <PieChart>
                    <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label
                    >
                        {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                    </Pie>
                    <Tooltip formatter={(val: number) => `${val.toFixed(2)} MW`} />
                    <Legend verticalAlign="bottom" align="center" />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};

export default AlarmList;
