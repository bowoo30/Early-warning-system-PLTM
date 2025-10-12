'use client';
import { useEffect, useState } from "react";
import ClusterData from "@/types/cluster";
import toast from 'react-hot-toast';


const Clustering = () => {
    const [data, setData] = useState<ClusterData[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            const response = await fetch('/api/cluster');
            const result = await response.json();
            setData(result);
        };
        fetchData(); // ← ini sekarang memanggil fungsi yang valid
    }, []);

    console.log(data);

    const handleChange = (index: number, field: keyof ClusterData, value: string) => {
        const newData = [...data];
        newData[index] = {
            ...newData[index],
            [field]: parseFloat(value) || 0,
        };
        setData(newData);
    };


    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await fetch('/api/cluster', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            });

            const result = await res.json();
            if (res.ok) {
                toast.success('Data berhasil disimpan');
            } else {
                toast.error('Gagal menyimpan data');
            }
        } catch (err) {
            console.error(err);
            toast.error('Terjadi kesalahan saat menyimpan');
        }
    };

    return (
        // <div className="mt-22 max-w-screen-xl mx-auto">
        //     <form action="" className="space-y-4 relative">
        //         <h1 className="text-2xl font-bold mb-4 text-gray-800">Clustering K-Means</h1>
        //         <div className="border border-gray-200 rounded-xl p-2">
        //             <label htmlFor="" className="text-gray-800 text-xl">Clustering C1</label>
        //             <div className="grid grid-cols-3 gap-4 mt-2">
        //                 <input type="text" placeholder="Masukkan data Gen 1" className="border border-gray-200 p-2 rounded-xl" />
        //                 <input type="text" placeholder="Masukkan data Gen 2" className="border border-gray-200 p-2 rounded-xl" />
        //                 <input type="text" placeholder="Masukkan data Line" className="border border-gray-200 p-2 rounded-xl" />
        //             </div>
        //         </div>
        //         <div className="border border-gray-200 rounded-xl p-2">
        //             <label htmlFor="" className="text-gray-800 text-xl">Clustering C2</label>
        //             <div className="grid grid-cols-3 gap-4 mt-2">
        //                 <input type="text" placeholder="Masukkan data Gen 1" className="border border-gray-200 p-2 rounded-xl" />
        //                 <input type="text" placeholder="Masukkan data Gen 2" className="border border-gray-200 p-2 rounded-xl" />
        //                 <input type="text" placeholder="Masukkan data Line" className="border border-gray-200 p-2 rounded-xl" />
        //             </div>
        //         </div>
        //         <div className="border border-gray-200 rounded-xl p-2">
        //             <label htmlFor="" className="text-gray-800 text-xl">Clustering C3</label>
        //             <div className="grid grid-cols-3 gap-4 mt-2">
        //                 <input type="text" placeholder="Masukkan data Gen 1" className="border border-gray-200 p-2 rounded-xl" />
        //                 <input type="text" placeholder="Masukkan data Gen 2" className="border border-gray-200 p-2 rounded-xl" />
        //                 <input type="text" placeholder="Masukkan data Line" className="border border-gray-200 p-2 rounded-xl" />
        //             </div>
        //         </div>
        //         <div className="border border-gray-200 rounded-xl p-2">
        //             <label htmlFor="" className="text-gray-800 text-xl">Clustering C4</label>
        //             <div className="grid grid-cols-3 gap-4 mt-2">
        //                 <input type="text" placeholder="Masukkan data Gen 1" className="border border-gray-200 p-2 rounded-xl" />
        //                 <input type="text" placeholder="Masukkan data Gen 2" className="border border-gray-200 p-2 rounded-xl" />
        //                 <input type="text" placeholder="Masukkan data Line" className="border border-gray-200 p-2 rounded-xl" />
        //             </div>
        //         </div>
        //         <div className="border border-gray-200 rounded-xl p-2">
        //             <label htmlFor="" className="text-gray-800 text-xl">Clustering C5</label>
        //             <div className="grid grid-cols-3 gap-4 mt-2">
        //                 <input type="text" placeholder="Masukkan data Gen 1" className="border border-gray-200 p-2 rounded-xl" />
        //                 <input type="text" placeholder="Masukkan data Gen 2" className="border border-gray-200 p-2 rounded-xl" />
        //                 <input type="text" placeholder="Masukkan data Line" className="border border-gray-200 p-2 rounded-xl" />
        //             </div>
        //         </div>
        //         <button className="absolute right-0 top-0 bg-blue-500 hover:bg-green-600 text-white font-bold py-2 px-6 rounded-xl transition cursor-pointer">Save</button>
        //     </form>
        // </div>
        <form onSubmit={handleSubmit} className="mt-22 max-w-screen-xl mx-auto space-y-4 relative">
            <h1 className="text-2xl font-bold mb-4 text-gray-800">Form Clustering K-Means</h1>
            {data.map((item, index) => (
                <div key={index} className="border border-gray-200 rounded-xl p-2">
                    <label className="text-gray-800 text-xl block mb-2">Clustering C{item.id}</label>
                    <div className="grid grid-cols-3 gap-4 mt-2">
                        <input
                            type="number"
                            value={item.gen_1}
                            onChange={(e) => handleChange(index, 'gen_1', e.target.value)}
                            placeholder="Masukkan data Gen 1"
                            className="border border-gray-200 p-2 rounded-xl"
                            step="any"
                        />
                        <input
                            type="number"
                            value={item.gen_2}
                            onChange={(e) => handleChange(index, 'gen_2', e.target.value)}
                            placeholder="Masukkan data Gen 2"
                            className="border border-gray-200 p-2 rounded-xl"
                            step="any"
                        />
                        <input
                            type="number"
                            value={item.line}
                            onChange={(e) => handleChange(index, 'line', e.target.value)}
                            placeholder="Masukkan data Line"
                            className="border border-gray-200 p-2 rounded-xl"
                            step="any"
                        />
                    </div>
                </div>
            ))}
            <button
                type="submit"
                className="absolute right-0 top-0 bg-blue-500 hover:bg-green-600 text-white font-bold py-2 px-6 rounded-xl transition cursor-pointer"
            >
                Simpan Data
            </button>
        </form>
    );
}

export default Clustering;