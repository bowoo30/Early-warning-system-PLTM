'use client';
import PieChart from "@/component/chart";
import LineChart from "@/component/lineChart";
import { useEffect, useState } from "react";
import GeneratorDashboard from "./generator/generatorPage";
import LineDashboard from "./line/linePage";
import AlarmList from "@/component/alarmList";

const HomePage = () => {
    const [data, setData] = useState([]);

    useEffect(() => {
        const data = async () => {
            const response = await fetch('/api/generator');
            const data = await response.json();
            setData(data);
        }
        data();
    }, []);

    // console.log('data', data);


    return (
        <div className="max-w-[1500px] mx-auto mt-20">
            <div className="grid grid-cols-3 gap-4 top-10 h-[280px] text-center">
                <div className="">
                    <PieChart />
                </div>
                <div className="">
                    <LineChart />
                </div>
                <div className="border">
                    <AlarmList/>
                </div>
            </div>
            <div className="mt-[4%] ">
                <GeneratorDashboard />
            </div>
        </div>
    );
}

export default HomePage;