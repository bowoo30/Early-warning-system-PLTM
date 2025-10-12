
import { motion } from 'framer-motion'; // For animations
import LineProps from '@/types/line';

interface LineCardProps {
    line: LineProps;
}

const LineCard = (
    { line }: LineCardProps
) => {
    const formatNumber = (value: number, decimals: number = 2) =>
        parseFloat(value.toString()).toFixed(decimals);

    // Determine status based on active power (example logic)
    const status = line.line_p < 1 ? 'Trip' : 'Running';
    const statusColor = line.line_p < 1 ? 'bg-red-500' : 'bg-green-500';

    console.log('status', line.line_p);

    return (
        <motion.div
            className="relative bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-lg rounded-xl p-6 flex flex-col transition-all duration-300 hover:shadow-2xl hover:-translate-y-1"
            role="region"
            aria-label="Line data"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">LINE</h3>
                <span className={`px-3 py-1 text-xs font-semibold text-white rounded-full ${statusColor}`}>
                    {status}
                </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-grow">
                <div className="flex flex-col space-y-3">
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Active Power</p>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Reactive Power</p>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Frequency</p>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Voltage RS</p>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Voltage ST</p>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Voltage TR</p>
                </div>
                <div className="text-center space-y-3">
                    <p className="text-sm font-bold text-blue-600 dark:text-blue-400">{formatNumber(line.line_p)} MW</p>
                    <p className="text-sm font-bold text-blue-600 dark:text-blue-400">{formatNumber(line.line_q)} MVAR</p>
                    <p className="text-sm font-bold text-blue-600 dark:text-blue-400">{formatNumber(line.line_f, 1)} Hz</p>
                    <p className="text-sm font-bold text-blue-600 dark:text-blue-400">{formatNumber(line.line_vr)} V</p>
                    <p className="text-sm font-bold text-blue-600 dark:text-blue-400">{formatNumber(line.line_vs)} V</p>
                    <p className="text-sm font-bold text-blue-600 dark:text-blue-400">{formatNumber(line.line_vt)} V</p>
                </div>
                <div className="text-center space-y-3">
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Current IA</p>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Current IB</p>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Current IC</p>
                </div>
                <div className="text-center space-y-3">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{formatNumber(line.line_ir)} A</p>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{formatNumber(line.line_is)} A</p>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-200">{formatNumber(line.line_it)} A</p>
                </div>
            </div>
        </motion.div>
    );
}

export default LineCard;