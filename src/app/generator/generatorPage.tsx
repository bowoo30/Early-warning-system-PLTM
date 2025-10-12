'use client';

import GeneratorCard from "@/component/CardGenerator";
import GeneratorProps from "@/types/generator";
import { useEffect, useState } from "react";

const GeneratorDashboard = () => {
    const [data, setData] = useState<GeneratorProps[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [resGen, resLine] = await Promise.all([
                    fetch('/api/generator/latest'),
                    fetch('/api/line/latest'),
                ]);

                if (!resGen.ok || !resLine.ok) {
                    throw new Error('Failed to fetch data');
                }

                const rawGenData: GeneratorProps[] = await resGen.json();
                const genData = rawGenData.map((item) => ({
                    ...item,
                    gen_p: item.gen_p / 1000, // ✅ Dibagi 1000 di sini
                    gen_q: item.gen_q / 100,
                    gen_f: item.gen_f,
                    gen_vr: item.gen_vr / 1000,
                    gen_vs: item.gen_vs / 1000,
                    gen_vt: item.gen_vt / 1000,
                    gen_ir: item.gen_ir,
                    gen_is: item.gen_is,
                    gen_it: item.gen_it
                }));
                const lineData = await resLine.json();

                const combinedData: GeneratorProps[] = [
                    ...genData,
                    {
                        id: lineData.id,
                        device_name: 'LINE_GRID',
                        gen_p: lineData.line_p / 1000,
                        gen_q: lineData.line_q / 10,
                        gen_f: lineData.line_f,
                        gen_vr: lineData.line_vr / 1000,
                        gen_vs: lineData.line_vs / 1000,
                        gen_vt: lineData.line_vt / 1000,
                        gen_ir: lineData.line_ir,
                        gen_is: lineData.line_is,
                        gen_it: lineData.line_it,
                    }
                ];

                setData(combinedData);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred');
            }
        };

        fetchData();
    }, []);

    // console.log('data combined', data);


    return (
        <div className="mt-2">
            {error && (
                <div className="text-red-600 dark:text-red-400 text-center py-4 font-medium">
                    {error}
                </div>
            )}
            {data.length === 0 && !error ? (
                <div className="text-center py-4 text-gray-600 dark:text-gray-400 animate-pulse">
                    Loading data...
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {data.map((device) => (
                        <GeneratorCard key={device.id} generator={device} />
                    ))}
                </div>
            )}
        </div>
    );
};

export default GeneratorDashboard;
