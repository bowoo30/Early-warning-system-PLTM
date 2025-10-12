"use client";

import { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";
import { kmeans } from "ml-kmeans";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { FiCalendar } from "react-icons/fi";
import Tippy from "@tippyjs/react";
import "tippy.js/dist/tippy.css";

const Plot = dynamic(() => import("react-plotly.js"), { ssr: false });

interface PowerData {
    generator_1_p: number;
    generator_2_p: number;
    line_p: number;
    time?: string;
}

const formatHour = (hourStr: string) => {
    const [date, hour] = hourStr.split("T");
    return `${date} ${hour}:00`;
};

const Scatter2DWithHeatmap = () => {
    const [clusters, setClusters] = useState<number[]>([]);
    const [trainingData, setTrainingData] = useState<PowerData[]>([]);
    const [selectedDate, setSelectedDate] = useState<Date | null>(new Date("2025-06-10"));
    const datePickerRef = useRef<any>(null);
    const [centers, setCenters] = useState<number[][]>([]);
    const [heatmapZ, setHeatmapZ] = useState<number[][]>([]);
    const [heatmapX, setHeatmapX] = useState<string[]>([]);
    const clusterLabels = [
        "Gangguan Eks (Semua OFF)",
        "Gangguan Int (Gen.2 OFF)",
        "Gangguan Int (Gen.1 OFF)",
        "Normal",
        "Gangguan Int (Gen.1&2 OFF, Line ON)",
    ];
    const clusterColors = ["red", "blue", "green", "orange", "purple"];

    useEffect(() => {
        const fetchCenters = async () => {
            const response = await fetch("/api/cluster");
            const result = await response.json();
            setCenters(result.map((d: any) => [d.gen_1, d.gen_2, d.line]));
        };
        fetchCenters();
    }, []);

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
        if (trainingData.length === 0 || centers.length === 0) return;

        const arrayOfArrays = trainingData.map(obj => [
            obj.generator_1_p,
            obj.generator_2_p,
            obj.line_p,
        ]);

        const result = kmeans(arrayOfArrays, 5, { initialization: centers });
        setClusters(result.clusters);

        const rawHours = [...new Set(trainingData.map(d => d.time?.slice(0, 13) ?? ""))];
        const formattedHours = rawHours.map(formatHour);
        const heatmapMatrix: number[][] = clusterLabels.map(() => Array(formattedHours.length).fill(0));

        trainingData.forEach((d, i) => {
            const hourRaw = d.time?.slice(0, 13) ?? "";
            const hourFormatted = formatHour(hourRaw);
            const hourIndex = formattedHours.indexOf(hourFormatted);
            const clusterIndex = result.clusters[i];

            if (hourIndex !== -1 && clusterIndex !== undefined) {
                heatmapMatrix[clusterIndex][hourIndex]++;
            }
        });

        setHeatmapZ(heatmapMatrix);
        setHeatmapX(formattedHours);
    }, [trainingData, centers]);

    const xAxis = trainingData.map((d, i) => d.time ?? i);
    const latestIndex = trainingData.length - 1;
    const latestCluster = clusters[latestIndex];
    const latestTime = trainingData[latestIndex]?.time ?? "-";

    const traceGen1 = {
        x: xAxis,
        y: trainingData.map(d => d.generator_1_p),
        type: "scatter",
        mode: "lines+markers",
        name: "Gen 1",
        marker: { color: "red", size: 5, symbol: "circle" },
        yaxis: "y1",
    };

    const traceGen2 = {
        x: xAxis,
        y: trainingData.map(d => d.generator_2_p),
        type: "scatter",
        mode: "lines+markers",
        name: "Gen 2",
        marker: { color: "blue", size: 5, symbol: "square" },
        yaxis: "y1",
    };

    const traceLine = {
        x: xAxis,
        y: trainingData.map(d => d.line_p),
        type: "scatter",
        mode: "lines+markers",
        name: "Line",
        marker: { color: "green", size: 5, symbol: "diamond" },
        yaxis: "y2",
    };

    return (
        <div className="w-full bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-100 mt-20">
            <div className="max-w-screen-xl mx-auto px-4">

                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-xl font-bold">Heatmap Gangguan</h2>

                    <div className="relative">
                        <button
                            onClick={() => datePickerRef.current?.setOpen(true)}
                            className="flex items-center gap-2 text-sm border py-1.5 px-3 rounded hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                            <FiCalendar size={16} />
                            <span>{selectedDate?.toLocaleDateString("id-ID")}</span>
                        </button>

                        <div className="absolute z-50">
                            <DatePicker
                                ref={datePickerRef}
                                selected={selectedDate}
                                onChange={(date) => setSelectedDate(date)}
                                dateFormat="yyyy-MM-dd"
                                popperPlacement="bottom-start"
                                popperProps={{
                                    modifiers: [
                                        {
                                            name: "preventOverflow",
                                            options: {
                                                boundary: "viewport",
                                            },
                                        },
                                    ],
                                }}
                                className="hidden"
                            />
                        </div>
                    </div>
                </div>

                {/* Status Gangguan */}
                <div className="mb-3 text-sm">
                    <span className="font-medium">Status: </span>
                    <Tippy content={clusterLabels[latestCluster]}>
                        <span className={`font-bold text-${clusterColors[latestCluster]}-600`}>
                            {clusterLabels[latestCluster] ?? "-"}
                        </span>
                    </Tippy>
                </div>

                {/* Grid Visualisasi */}
                <div className="grid md:grid-cols-2 gap-6 bg-gray-50 dark:bg-gray-800 p-4 rounded-lg shadow-sm">
                    {/* Line Chart */}
                    <div className="rounded-lg bg-white dark:bg-gray-900 p-3 shadow-sm">
                        <Plot
                            className="w-full h-full"
                            data={[traceGen1, traceGen2, traceLine]}
                            layout={{
                                autosize: true,
                                height: 260,
                                margin: { t: 20, l: 50, r: 30, b: 50 },
                                xaxis: {
                                    title: "Waktu",
                                    tickfont: { size: 10 },
                                    tickangle: -45,
                                },
                                yaxis: {
                                    title: "Power Generator (kW)",
                                    tickfont: { size: 10 },
                                },
                                yaxis2: {
                                    title: "Power Line (kW)",
                                    overlaying: "y",
                                    side: "right",
                                    tickfont: { size: 10 },
                                    showgrid: false,
                                },
                                legend: {
                                    orientation: "h",
                                    x: 0.5,
                                    y: -0.3,
                                    xanchor: "center",
                                    font: { size: 10 },
                                },
                            }}
                            config={{ displayModeBar: false, responsive: true }}
                        />

                    </div>

                    {/* Heatmap */}
                    <div className="rounded-lg bg-white dark:bg-gray-900 p-3 shadow-sm">
                        <Plot
                            className="w-full h-full"
                            data={[{
                                z: heatmapZ,
                                x: heatmapX,
                                y: clusterLabels,
                                type: "heatmap",
                                colorscale: "YlOrRd",
                                showscale: true,
                                text: clusterLabels.map((label, i) =>
                                    heatmapX.map((hour, j) => {
                                        const value = heatmapZ[i][j];
                                        return `🕒 Jam: ${hour}<br>📌 Jenis: ${label}<br>📊 Jumlah: ${value}`;
                                    })
                                ),
                                hoverinfo: "text",
                                texttemplate: "%{z}",
                                textfont: {
                                    size: 10,
                                    color: "black",
                                },
                            }]}
                            layout={{
                                title: "Heatmap Distribusi Gangguan per Jam",
                                xaxis: { title: "Jam", tickangle: -45, tickfont: { size: 8 } },
                                yaxis: { title: "Jenis Gangguan", tickfont: { size: 9 } },
                                margin: { t: 40, l: 140, r: 20, b: 60 },
                                height: 300,
                                shapes: [{
                                    type: "line",
                                    x0: formatHour(latestTime.slice(0, 13)),
                                    x1: formatHour(latestTime.slice(0, 13)),
                                    y0: -0.5,
                                    y1: clusterLabels.length - 0.5,
                                    line: {
                                        color: "black",
                                        width: 1,
                                        dash: "dot",
                                    },
                                }],
                            }}
                            config={{ displayModeBar: false, responsive: true }}
                        />

                    </div>
                </div>

                {/* Ringkasan Cluster */}
                <div className="mt-6">
                    <h4 className="font-semibold text-sm mb-1">📊 Ringkasan Cluster:</h4>
                    <ul className="list-disc text-sm ml-6 text-gray-700 dark:text-gray-300">
                        {clusterLabels.map((label, i) => (
                            <li key={i}>
                                {label}: {clusters.filter(c => c === i).length} data
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );

};

export default Scatter2DWithHeatmap;
