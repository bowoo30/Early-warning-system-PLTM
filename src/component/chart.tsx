'use client';

import { useEffect, useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const COLORS = ['#0088FE', '#FF8042']; // Warna untuk actual dan sisa

const PieChartComponent = () => {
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
        { name: 'Actual active power', value: linePower },
        { name: 'Capacity 10 Mw', value: Math.max(10 - linePower, 0) },
    ];
    // console.log('pieData', linePower);
    

    return (
        <div className=" bg-white px-5 rounded-2xl border border-gray-200 py-4">
            <h3 className="text-center font-light mb-2">Actual Active Power</h3>
            <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                    <Pie
                        data={pieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={60}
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

export default PieChartComponent;
