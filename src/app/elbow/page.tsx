"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { kmeans } from "ml-kmeans";

const Plot = dynamic(() => import("react-plotly.js"), { ssr: false });

function calculateWCSS(data: number[][], labels: number[], centers: number[][]): number {
    if (data.length === 0 || labels.length !== data.length || centers.length === 0) return 0;

    let totalWCSS = 0;

    for (let i = 0; i < data.length; i++) {
        const clusterIndex = labels[i];
        const center = centers[clusterIndex];
        const diff = data[i].map((val, idx) => val - center[idx]);
        const squaredDistance = diff.reduce((sum, d) => sum + d * d, 0);
        totalWCSS += squaredDistance;
    }

    return totalWCSS;
}

export default function ElbowChart() {
    const [data, setData] = useState<number[][]>([]);
    const [wcss, setWCSS] = useState<{ k: number; wcss: number }[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch("/api/cluster");
                const raw = await res.json();
                const formatted = raw.map((d: any) => [d.gen_1, d.gen_2, d.line]);
                setData(formatted);
            } catch (err) {
                console.error("Gagal mengambil data:", err);
            }
        };

        fetchData();
    }, []);

    useEffect(() => {
        if (data.length === 0) return;

        const results: { k: number; wcss: number }[] = [];

        for (let k = 1; k <= 6; k++) {
            try {
                const km = kmeans(data, k);
                const wcssValue = calculateWCSS(data, km.clusters, km.centroids);
                results.push({ k, wcss: parseFloat(wcssValue.toFixed(2)) });
            } catch (err) {
                console.error(`Error saat menghitung WCSS untuk K=${k}`, err);
            }
        }

        setWCSS(results);
    }, [data]);

    return (
        <div className="w-full mt-8 flex justify-center">
            <div className="w-full max-w-[600px]">
                <h3 className="text-base font-semibold text-center mb-4">
                    Elbow Method: WCSS vs Jumlah Cluster (K)
                </h3>
                <Plot
                    data={[
                        {
                            x: wcss.map((item) => item.k),
                            y: wcss.map((item) => item.wcss),
                            type: "scatter",
                            mode: "lines+markers",
                            marker: { color: "red", size: 6 },
                            line: { shape: "spline", width: 2 },
                            name: "Within-Cluster Sum of Squares (WCSS)",
                            showlegend: true,
                        },
                        {
                            x: [5],
                            y: wcss.find(item => item.k === 5)?.wcss || [],
                            type: "scatter",
                            mode: "markers",
                            marker: { color: "blue", size: 10, symbol: "star" },
                            name: "Pemilihan K Optimal (K=5)",
                            showlegend: true,
                        }
                    ]}
                    layout={{
                        title: {
                            text: "Elbow Method untuk Menentukan Jumlah Cluster Optimal",
                            font: { size: 14 }
                        },
                        xaxis: {
                            title: "Jumlah Cluster (K)",
                            dtick: 1,
                            tickfont: { size: 10 },
                            titlefont: { size: 12 }
                        },
                        yaxis: {
                            title: "Within-Cluster Sum of Squares (WCSS)",
                            tickfont: { size: 10 },
                            titlefont: { size: 12 }
                        },
                        legend: {
                            x: 0.5,
                            y: -0.3,
                            xanchor: "center",
                            orientation: "h",
                            font: { size: 10 }
                        },
                        margin: { t: 50, r: 30, l: 60, b: 80 },
                        hovermode: "closest",
                        autosize: true,
                    }}
                    style={{
                        width: "100%",
                        height: "250px",
                    }}
                />
            </div>
        </div>
    );
}
