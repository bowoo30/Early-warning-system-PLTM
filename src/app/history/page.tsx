"use client";

import { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import { kmeans } from "ml-kmeans";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { FiCalendar } from "react-icons/fi";

const Plot = dynamic(() => import("react-plotly.js"), { ssr: false });

interface PowerData {
    generator_1_p: number;
    generator_2_p: number;
    line_p: number;
    time?: string;
}

const Scatter2D = () => {
    const [clusters, setClusters] = useState<number[]>([]);
    const [trainingData, setTrainingData] = useState<PowerData[]>([]);
    const [selectedDate, setSelectedDate] = useState<Date | null>(new Date("2025-06-10"));
    const datePickerRef = useRef<any>(null);

    const clusterLabels = [
        "Gangguan Eksternal (Semua OFF)",
        "Gangguan Internal (Gen.2 OFF)",
        "Gangguan Internal (Gen.1 OFF)",
        "Normal",
        "Gangguan Internal (Gen.1&2 OFF, Line ON)",
    ];

    const clusterColors = ["red", "blue", "green", "orange", "purple"];

    useEffect(() => {
        if (!selectedDate) return;
        const formattedDate = selectedDate.toISOString().split("T")[0];

        const fetchData = async () => {
            try {
                const response = await fetch(`/api/data?date=${formattedDate}`);
                const data = await response.json();

                const gen1 = data.generators?.filter((d: any) => d.device_name === "GENERATOR_UNIT_1");
                const gen2 = data.generators?.filter((d: any) => d.device_name === "GENERATOR_UNIT_2");
                const lines = data.lines || [];

                const gens: PowerData[] = [];

                for (let i = 0; i < gen1.length; i++) {
                    if (gen1[i] && gen2[i] && lines[i]) {
                        gens.push({
                            generator_1_p: gen1[i].gen_p / 1000,
                            generator_2_p: gen2[i].gen_p / 1000,
                            line_p: lines[i].line_p / 1000,
                            time: gen1[i].created_at,
                        });
                    }
                }

                setTrainingData(gens);
            } catch (error) {
                console.error("Failed to fetch:", error);
                setTrainingData([]);
            }
        };

        fetchData();
    }, [selectedDate]);

    useEffect(() => {
        if (trainingData.length === 0) return;

        const arrayOfArrays = trainingData.map(obj => [
            obj.generator_1_p,
            obj.generator_2_p,
            obj.line_p,
        ]);

        const centers = [
            [0, 0, 0],
            [4.62, 0, 4.51],
            [0.0, 4.6, 4.6],
            [3.5, 3.1, 6.7],
            [0, 0, 7],
        ];

        const result = kmeans(arrayOfArrays, 5, { initialization: centers });
        setClusters(result.clusters);
    }, [trainingData]);

    const xAxis = trainingData.map((d, i) => d.time ?? i);

    const traceGen1 = {
        x: xAxis,
        y: trainingData.map(d => d.generator_1_p),
        type: "scatter",
        mode: "markers",
        name: "Gen 1",
        marker: { color: "red", size: 5, symbol: "circle" },
        yaxis: "y1",
    };

    const traceGen2 = {
        x: xAxis,
        y: trainingData.map(d => d.generator_2_p),
        type: "scatter",
        mode: "markers",
        name: "Gen 2",
        marker: { color: "blue", size: 5, symbol: "square" },
        yaxis: "y1",
    };

    const traceLine = {
        x: xAxis,
        y: trainingData.map(d => d.line_p),
        type: "scatter",
        mode: "markers",
        name: "Line",
        marker: { color: "green", size: 5, symbol: "diamond" },
        yaxis: "y2",
    };

    const latestIndex = trainingData.length - 1;
    const latestCluster = clusters[latestIndex];
    const latestTime = trainingData[latestIndex]?.time ?? "-";
    const itemsPerPage = 18;
    const [currentPage, setCurrentPage] = useState(1);
    const totalPages = Math.ceil(trainingData.length / itemsPerPage);
    const paginatedData = trainingData.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );


    return (
        <div className="max-w-screen-xl relative mx-auto mt-20 bg-white rounded-xl border border-gray-200 p-2">
            <div className="absolute top-2 right-2 flex gap-2 mb-2">
                <button
                    onClick={() => datePickerRef.current?.setOpen(true)}
                    className="flex items-center gap-2 text-xs border px-2 py-1 rounded shadow-sm hover:bg-gray-100"
                >
                    <FiCalendar size={14} />
                    <span>{selectedDate?.toLocaleDateString("id-ID")}</span>
                </button>
                <DatePicker
                    ref={datePickerRef}
                    selected={selectedDate}
                    onChange={date => setSelectedDate(date)}
                    dateFormat="yyyy-MM-dd"
                    className="hidden"
                />
            </div>
            <p className="text-center mr-10">Clustering K-Means</p>

            <div className="mt-2 text-xs text-gray-700">
                🔍 <strong>Status:</strong>{" "}
                <span className={`font-semibold ${clusterColors[latestCluster]}`}>
                    {clusterLabels[latestCluster] ?? "-"}
                </span>
            </div>
            {trainingData.length === clusters.length ? (
                <>
                    <div className="mt-2 overflow-y-auto text-xs">
                        <table className="min-w-full text-left border border-gray-300">
                            <thead className="bg-gray-100 text-gray-700 sticky top-0">
                                <tr>
                                    <th className="px-2 py-1 border-b border-gray-300">No</th>
                                    <th className="px-2 py-1 border-b border-gray-300">Waktu</th>
                                    <th className="px-2 py-1 border-b border-gray-300">Generator 1 (kW)</th>
                                    <th className="px-2 py-1 border-b border-gray-300">Generator 2 (kW)</th>
                                    <th className="px-2 py-1 border-b border-gray-300">Line (kW)</th>
                                    <th className="px-2 py-1 border-b border-gray-300">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedData.map((item, i) => {
                                    const globalIndex = (currentPage - 1) * itemsPerPage + i;
                                    return (
                                        <tr key={i} className="border-t border-gray-200 hover:bg-gray-50">
                                            <td className="px-2 py-1">{globalIndex + 1}</td>
                                            <td className="px-2 py-1">{new Date(item.time ?? "").toLocaleTimeString("id-ID")}</td>
                                            <td className="px-2 py-1">{item.generator_1_p.toFixed(2)}</td>
                                            <td className="px-2 py-1">{item.generator_2_p.toFixed(2)}</td>
                                            <td className="px-2 py-1">{item.line_p.toFixed(2)}</td>
                                            <td className={`px-2 py-1 font-medium ${clusterColors[clusters[globalIndex]]}`}>
                                                {clusterLabels[clusters[globalIndex]] ?? "-"}
                                            </td>
                                        </tr>
                                    );
                                })}

                            </tbody>
                        </table>
                        <div className="flex justify-center mt-2 gap-1 text-xs">
                            {/* Tombol "1" jika tidak di halaman pertama */}
                            {currentPage > 3 && (
                                <>
                                    <button
                                        onClick={() => setCurrentPage(1)}
                                        className="px-2 py-1 border rounded hover:bg-gray-100"
                                    >
                                        1
                                    </button>
                                    <span className="px-2 py-1">...</span>
                                </>
                            )}

                            {/* Halaman sekitar currentPage */}
                            {Array.from({ length: totalPages }, (_, i) => i + 1)
                                .filter(page => Math.abs(page - currentPage) <= 2)
                                .map(page => (
                                    <button
                                        key={page}
                                        onClick={() => setCurrentPage(page)}
                                        className={`px-2 py-1 border rounded ${currentPage === page ? "bg-blue-500 text-white" : "hover:bg-gray-100"
                                            }`}
                                    >
                                        {page}
                                    </button>
                                ))}

                            {/* Tombol terakhir jika jauh */}
                            {currentPage < totalPages - 2 && (
                                <>
                                    <span className="px-2 py-1">...</span>
                                    <button
                                        onClick={() => setCurrentPage(totalPages)}
                                        className="px-2 py-1 border rounded hover:bg-gray-100"
                                    >
                                        {totalPages}
                                    </button>
                                </>
                            )}

                            {/* Tombol Next */}
                            <button
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="px-2 py-1 border rounded hover:bg-gray-100 disabled:opacity-50"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                </>
            ) : (
                <p className="text-center text-xs text-gray-400">Memuat data...</p>
            )}
        </div>
    );
};

export default Scatter2D;
