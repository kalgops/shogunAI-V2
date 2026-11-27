"use client";

import { useState } from "react";

interface EnvironmentControlsProps {
    onEnvironmentChange: (preset: string) => void;
    onAutoRotateToggle: (enabled: boolean) => void;
}

export default function EnvironmentControls({
    onEnvironmentChange,
    onAutoRotateToggle
}: EnvironmentControlsProps) {
    const [selectedEnvironment, setSelectedEnvironment] = useState("studio");
    const [autoRotate, setAutoRotate] = useState(false);

    const environments = [
        { key: "studio", label: "Studio" },
        { key: "city", label: "City" },
        { key: "sunset", label: "Sunset" },
        { key: "forest", label: "Forest" },
        { key: "apartment", label: "Apartment" },
        { key: "night", label: "Night" },
    ];

    const handleEnvironmentChange = (preset: string) => {
        setSelectedEnvironment(preset);
        onEnvironmentChange(preset);
    };

    const handleAutoRotateToggle = () => {
        const newValue = !autoRotate;
        setAutoRotate(newValue);
        onAutoRotateToggle(newValue);
    };

    return (
        <div className="absolute bottom-4 right-4 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm rounded-lg shadow-lg p-3 min-w-[200px]">
            <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Avatar Settings
            </h3>

            {/* Environment Selector */}
            <div className="mb-3">
                <label className="text-xs text-gray-600 dark:text-gray-400 block mb-1">
                    Environment
                </label>
                <select
                    value={selectedEnvironment}
                    onChange={(e) => handleEnvironmentChange(e.target.value)}
                    className="w-full text-xs p-1.5 border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                >
                    {environments.map((env) => (
                        <option key={env.key} value={env.key}>
                            {env.label}
                        </option>
                    ))}
                </select>
            </div>

            {/* Auto Rotate Toggle */}
            <div className="flex items-center justify-between">
                <label className="text-xs text-gray-600 dark:text-gray-400">
                    Auto Rotate
                </label>
                <button
                    onClick={handleAutoRotateToggle}
                    className={`w-8 h-4 rounded-full transition-colors ${autoRotate
                            ? "bg-blue-500"
                            : "bg-gray-300 dark:bg-gray-600"
                        }`}
                >
                    <div
                        className={`w-3 h-3 bg-white rounded-full transition-transform ${autoRotate ? "translate-x-4" : "translate-x-0.5"
                            }`}
                    />
                </button>
            </div>
        </div>
    );
}