const TableGrid = () => {
    return (
        <div className="flex">
            <div className="border">
                <div className="flex items-center justify-between">
                    <p className="text-md py-2 font-bold text-gray-600 dark:text-gray-300">Generator 1</p>
                    <p>Running</p>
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
                        <p className="text-sm font-bold bg-gray-300 text-amber-600 dark:text-amber-400">
                            <span className="text-xs">MW</span>
                        </p>
                        <p className="text-sm font-bold  bg-gray-300 text-amber-600 dark:text-amber-400">
                            <span className="text-xs">MVAR</span>
                        </p>
                        <p className="text-sm font-bold  bg-gray-300 text-amber-600 dark:text-amber-400">
                            <span className="text-xs">Hz</span>
                        </p>
                        <p className="text-sm font-bold  bg-gray-300 text-amber-600 dark:text-amber-400">
                            <span className="text-xs">V</span>
                        </p>
                        <p className="text-sm font-bold  bg-gray-300 text-amber-600 dark:text-amber-400">
                            <span className="text-xs">V</span>
                        </p>
                        <p className="text-sm font-bold  bg-gray-300 text-amber-600 dark:text-amber-400">
                            <span className="text-xs">V</span>
                        </p>
                    </div>
                    <div className="text-center space-y-3">
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Current IA</p>
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Current IB</p>
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Current IC</p>
                    </div>
                    <div className="text-center space-y-3">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                            <span className="text-xs">A</span>
                        </p>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                            <span className="text-xs">A</span>
                        </p>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                            <span className="text-xs">A</span>
                        </p>
                    </div>
                </div>
            </div>
            <div className="border">
                <p className="text-md font-bold text-gray-600 dark:text-gray-300 py-2">Generator 1</p>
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
                        <p className="text-sm font-bold bg-gray-300 text-amber-600 dark:text-amber-400">
                            <span className="text-xs">MW</span>
                        </p>
                        <p className="text-sm font-bold  bg-gray-300 text-amber-600 dark:text-amber-400">
                            <span className="text-xs">MVAR</span>
                        </p>
                        <p className="text-sm font-bold  bg-gray-300 text-amber-600 dark:text-amber-400">
                            <span className="text-xs">Hz</span>
                        </p>
                        <p className="text-sm font-bold  bg-gray-300 text-amber-600 dark:text-amber-400">
                            <span className="text-xs">V</span>
                        </p>
                        <p className="text-sm font-bold  bg-gray-300 text-amber-600 dark:text-amber-400">
                            <span className="text-xs">V</span>
                        </p>
                        <p className="text-sm font-bold  bg-gray-300 text-amber-600 dark:text-amber-400">
                            <span className="text-xs">V</span>
                        </p>
                    </div>
                    <div className="text-center space-y-3">
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Current IA</p>
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Current IB</p>
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-300">Current IC</p>
                    </div>
                    <div className="text-center space-y-3">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                            <span className="text-xs">A</span>
                        </p>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                            <span className="text-xs">A</span>
                        </p>
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-200">
                            <span className="text-xs">A</span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default TableGrid;