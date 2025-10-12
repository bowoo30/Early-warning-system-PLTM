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
    const [centers, setCenters] = useState<number[][]>([]);


    const clusterLabels = [
        "Gangguan Eksternal (Semua OFF)",
        "Gangguan Internal (Gen.2 OFF)",
        "Gangguan Internal (Gen.1 OFF)",
        "Normal",
        "Gangguan Internal (Gen.1&2 OFF, Line ON)",
    ];

    const clusterColors = ["red", "blue", "green", "orange", "purple"];

    useEffect(() => {
        const fetchData = async () => {
            const response = await fetch('/api/cluster');
            const result = await response.json();
            setCenters(result.map((d: any) => [d.gen_1, d.gen_2, d.line]));
        };
        fetchData(); // ← ini sekarang memanggil fungsi yang valid
    }, []);
    // console.log("centers", centers);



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

        // const centers = [
        //     [0, 0, 0],
        //     [4.62, 0, 4.51],
        //     [0.0, 4.6, 4.6],
        //     [3.5, 3.1, 6.7],
        //     [0, 0, 7],
        // ];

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

    return (
        <div className="relative w-[490px] h-[265px] bg-white rounded-xl border border-gray-200 p-2">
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
                    <Plot
                        data={[traceGen1, traceGen2, traceLine]}
                        layout={{
                            height: 200,
                            width: 480,
                            xaxis: { title: "", tickfont: { size: 8 } },
                            yaxis: {
                                title: "",
                                side: "left",
                                tickfont: { size: 8 },
                            },
                            yaxis2: {
                                overlaying: "y",
                                side: "right",
                                showgrid: false,
                                tickfont: { size: 8 },
                            },
                            margin: { t: 10, l: 30, r: 30, b: 30 },
                            legend: {
                                orientation: "h",
                                x: 0.5,
                                y: -0.3,
                                font: { size: 10 },
                                xanchor: "center",
                            },
                        }}
                        config={{ displayModeBar: false, responsive: true }}
                    />

                </>
            ) : (
                <p className="text-center text-xs text-gray-400">Memuat data...</p>
            )}
        </div>
    );
};

export default Scatter2D;
