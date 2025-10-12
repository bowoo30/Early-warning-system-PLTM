import PieChart from "@/component/chart";
import LineChart from "@/component/lineChart";
import GeneratorDashboard from "../generator/generatorPage";
import CardActual from "@/component/CardActual";
import Scatter2D from "../kmeans/page";


const Dashboards = () => {
    return (
        <div className="max-w-[1500px] mx-auto mt-20">
            <CardActual />
            <div className="grid grid-cols-3 gap-4 mt-2">
                <div className="">
                    <PieChart />
                </div>
                <div>
                    <LineChart />
                </div>
                <div>
                    <Scatter2D />
                </div>
            </div>
            <div className="">
                <GeneratorDashboard />
            </div>
        </div>
    );
}

export default Dashboards;