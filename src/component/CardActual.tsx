'use client';

import { useEffect, useState } from 'react';
import GeneratorProps from '@/types/generator';
import LineProps from '@/types/line';
import WaterProps from '@/types/waterlevel';

const CardActual = () => {
    const [gen1, setGen1] = useState<number | null>(null);
    const [gen2, setGen2] = useState<number | null>(null);
    const [lineP, setLineP] = useState<number | null>(null);
    const [debit, setDebit] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [dataRes, lineRes, waterRes] = await Promise.all([
                    fetch(`/api/generator/latest`, { next: { revalidate: 60 } }),
                    fetch(`/api/line/latest`, { next: { revalidate: 60 } }),
                    fetch(`/api/waterlevel/latest`, { next: { revalidate: 60 } }),
                ]);

                const [dataJson, lineJson, waterJson] = await Promise.all([
                    dataRes.json(),
                    lineRes.json(),
                    waterRes.json(),
                ]);

                const generatorData: GeneratorProps[] = dataJson;
                const lineData: LineProps[] = [lineJson]; // bungkus jadi array
                const waterData: WaterProps[] = [waterJson];

                generatorData.forEach((item) => {
                    if (item.device_name === 'GENERATOR_UNIT_1') {
                        setGen1(item.gen_p / 1000);
                    } else if (item.device_name === 'GENERATOR_UNIT_2') {
                        setGen2(item.gen_p / 1000);
                    }
                });

                // console.log('generatorData', generatorData);

                if (lineData.length > 0) {
                    setLineP(lineData[0].line_p / 1000);
                }

                const tailrace = waterData.find((w) => w.device_name === 'Waterlevel_Tailrace2');
                if (tailrace) {
                    setDebit(tailrace.water_debit);
                }

                setError(null);
            } catch (err: any) {
                console.error('Gagal fetch:', err.message);
                setError('Gagal memuat data aktual.');
            }
        };

        fetchData();
    }, []);
    // console.log('gen1', gen1);
    // console.log('gen2', gen2);
    
    return (
        <div className="grid grid-cols-4 gap-4">
            <div className="border border-gray-200 py-2 px-4 rounded-2xl bg-gray-100">
                <h2 className="text-xl font-light mb-1">Active Power Gen 1</h2>
                <p className="text-5xl font-bold flex items-end justify-end gap-x-5">
                    {gen1 !== null ? gen1.toFixed(1) : '-'} <span className="text-2xl font-medium">MW</span>
                </p>
            </div>
            <div className="border border-gray-200 py-2 px-4 rounded-2xl bg-gray-100">
                <h2 className="text-xl font-medium mb-q">Active Power Gen 2</h2>
                <p className="text-5xl font-bold flex items-end justify-end gap-x-5">
                    {gen2 !== null ? gen2.toFixed(1) : '-'} <span className="text-2xl font-medium">MW</span>
                </p>
            </div>
            <div className="border border-gray-200 py-2 px-4 rounded-2xl bg-gray-100">
                <h2 className="text-xl font-medium mb-1">Active Power Line</h2>
                <p className="text-5xl font-bold flex items-end justify-end gap-x-5">
                    {lineP !== null ? lineP.toFixed(1) : '-'} <span className="text-2xl font-medium">MW</span>
                </p>
            </div>
            <div className="border border-gray-200 py-2 px-4 rounded-2xl bg-gray-100">
                <h2 className="text-xl font-medium mb-1">Debit Air</h2>
                <p className="text-5xl font-bold flex items-end justify-end gap-x-5">
                    {debit !== null ? debit.toFixed(2) : '-'} <span className="text-2xl font-medium">m³/s</span>
                </p>
            </div>
            {error && (
                <div className="col-span-4 text-red-600 font-medium text-center mt-4">
                    {error}
                </div>
            )}
        </div>
    );
};

export default CardActual;
