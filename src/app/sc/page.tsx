"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { kmeans } from "ml-kmeans";
import { euclidean } from "ml-distance-euclidean";

const Plot = dynamic(() => import("react-plotly.js"), { ssr: false });

function calculateSilhouette(data: number[][], labels: number[]): number {
    const n = data.length;
    if (n === 0 || data[0].length === 0 || labels.length !== n) return 0;

    let totalScore = 0;

    for (let i = 0; i < n; i++) {
        const sameCluster = data.filter((_, j) => labels[j] === labels[i] && j !== i);
        const otherClusters = [...new Set(labels)].filter((k) => k !== labels[i]);

        const a = sameCluster.length > 0
            ? sameCluster.reduce((sum, point) => sum + euclidean(data[i], point), 0) / sameCluster.length
            : 0;

        const b = otherClusters.length > 0
            ? Math.min(...otherClusters.map((k) => {
                const clusterPoints = data.filter((_, j) => labels[j] === k);
                return clusterPoints.length > 0
                    ? clusterPoints.reduce((sum, p) => sum + euclidean(data[i], p), 0) / clusterPoints.length
                    : Infinity;
            }))
            : 0;

        const s = b === 0 && a === 0 ? 0 : (b - a) / Math.max(a, b);
        totalScore += s;
    }

    return totalScore / n;
}

export default function SilhouetteChart() {
    const [data, setData] = useState<number[][]>([]);
    const [scores, setScores] = useState<{ k: number; score: number }[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            const res = await fetch("/api/cluster");
            const raw = await res.json();

            // pastikan struktur data [gen1, gen2, line]
            const formatted = raw.map((d: any) => [d.gen_1, d.gen_2, d.line]);
            setData(formatted);
        };

        fetchData();
    }, []);

    useEffect(() => {
        if (data.length === 0) return;

        const results: { k: number; score: number }[] = [];

        for (let k = 1; k <= 5; k++) {
            try {
                const km = kmeans(data, k);
                const score = calculateSilhouette(data, km.clusters);
                results.push({ k, score: parseFloat(score.toFixed(4)) });
            } catch (err) {
                console.error(`Error K=${k}`, err);
            }
        }

        setScores(results);
    }, [data]);

    return (
        <div className="w-full">
            <Plot
                data={[
                    {
                        x: scores.map((s) => s.k),
                        y: scores.map((s) => s.score),
                        type: "scatter",
                        mode: "lines+markers",
                        marker: { color: "blue" },
                        name: "Silhouette Score"
                    },
                ]}
                layout={{
                    title: "Silhouette Score vs Jumlah Cluster (K)",
                    xaxis: { title: "Jumlah Cluster (K)" },
                    yaxis: { title: "Silhouette Score" },
                    legend: {
                        orientation: "h",
                        x: 0.5,
                        xanchor: "center",
                        y: -0.2
                    }
                }}
            />
        </div>
    );
}
