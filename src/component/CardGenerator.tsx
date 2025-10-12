'use client';

import { motion } from 'framer-motion'; // For animations
import GeneratorProps from '@/types/generator';

interface GeneratorCardProps {
    generator: GeneratorProps;
}


const GeneratorCard = (
    { generator }: GeneratorCardProps) => {
    // Format numbers to 2 decimal places for consistency
    const formatNumber = (value: number, decimals: number = 2) =>
        parseFloat(value.toString()).toFixed(decimals);

    // Determine status based on active power (example logic)
    const status = generator.gen_p < 1 ? 'Trip' : 'Running';
    const statusColor = generator.gen_p < 1 ? 'bg-red-500' : 'bg-green-500';

    // console.log('status', generator.gen_p);

    return (
        <motion.div
            className="relative bg-white border border-gray-200 rounded-2xl px-6 py-3 flex flex-col transition-all duration-300 hover:shadow-2xl hover:-translate-y-1"
            role="region"
            aria-label={`Generator data for ${generator.device_name}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
        >
            {/* Header with Status Badge */}
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                    {generator.device_name}
                </h3>
                <span
                    className={`px-3 py-1 text-xs font-semibold text-white rounded-full ${statusColor}`}
                >
                    {status}
                </span>
            </div>

            {/* Data Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 flex-grow">
                <div className="flex flex-col space-y-3">
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Active Power</p>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Reactive Power</p>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Frequency</p>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Voltage RS</p>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Voltage ST</p>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Voltage TR</p>
                </div>
                <div className="text-center space-y-2">
                    <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                        {formatNumber(generator.gen_p)} <span className="text-xs">MW</span>
                    </p>
                    <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                        {formatNumber(generator.gen_q)} <span className="text-xs">MVAR</span>
                    </p>
                    <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                        {formatNumber(generator.gen_f, 1)} <span className="text-xs">Hz</span>
                    </p>
                    <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                        {formatNumber(generator.gen_vr)} <span className="text-xs">kV</span>
                    </p>
                    <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                        {formatNumber(generator.gen_vs)} <span className="text-xs">kV</span>
                    </p>
                    <p className="text-sm font-bold text-amber-600 dark:text-amber-400">
                        {formatNumber(generator.gen_vt)} <span className="text-xs">kV</span>
                    </p>
                </div>
                <div className="text-center space-y-3">
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Current IA</p>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Current IB</p>
                    <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Current IC</p>
                </div>
                <div className="text-center space-y-2">
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                        {formatNumber(generator.gen_ir)} <span className="text-xs">A</span>
                    </p>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                        {formatNumber(generator.gen_is)} <span className="text-xs">A</span>
                    </p>
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                        {formatNumber(generator.gen_it)} <span className="text-xs">A</span>
                    </p>
                </div>
            </div>

            {/* Hover Tooltip (Optional) */}
            <div className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-300 bg-gray-900/80 dark:bg-gray-700/80 rounded-xl flex items-center justify-center">
                <p className="text-white text-sm font-medium">Click for detailed view</p>
            </div>
        </motion.div>
    );
};

export default GeneratorCard;