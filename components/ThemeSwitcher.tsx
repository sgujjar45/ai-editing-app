
import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { PaletteIcon } from './icons/PaletteIcon';
import { SunIcon } from './icons/SunIcon';
import { MoonIcon } from './icons/MoonIcon';

const ACCENTS = [
    { name: 'blue', color: 'bg-blue-500' },
    { name: 'green', color: 'bg-green-500' },
    { name: 'purple', color: 'bg-purple-500' },
    { name: 'orange', color: 'bg-orange-500' },
];

const BACKGROUNDS = [
    { name: 'zinc', light: 'bg-zinc-100', dark: 'bg-zinc-950' },
    { name: 'slate', light: 'bg-slate-100', dark: 'bg-slate-900' },
    { name: 'stone', light: 'bg-stone-100', dark: 'bg-stone-900' },
]

const ThemeSwitcher: React.FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const { theme, setTheme, accent, setAccent, backgroundTheme, setBackgroundTheme } = useTheme();
    const popoverRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={popoverRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="p-2 rounded-full text-muted-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                aria-label="Customize theme"
            >
                <PaletteIcon className="w-5 h-5" />
            </button>
            {isOpen && (
                <div className="absolute top-full right-0 mt-2 w-64 p-4 bg-card border border-border rounded-lg shadow-lg z-30">
                    <div className="space-y-4">
                        <div>
                            <p className="text-sm font-medium text-muted-foreground mb-2">Mode</p>
                            <div className="grid grid-cols-2 gap-2">
                                <button onClick={() => setTheme('light')} className={`w-full flex items-center justify-center gap-2 px-3 py-1.5 text-sm rounded-md ${theme === 'light' ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-accent'}`}>
                                    <SunIcon className="w-4 h-4" />
                                    <span>Light</span>
                                </button>
                                <button onClick={() => setTheme('dark')} className={`w-full flex items-center justify-center gap-2 px-3 py-1.5 text-sm rounded-md ${theme === 'dark' ? 'bg-primary text-primary-foreground' : 'bg-muted hover:bg-accent'}`}>
                                    <MoonIcon className="w-4 h-4" />
                                    <span>Dark</span>
                                </button>
                            </div>
                        </div>
                         <div>
                            <p className="text-sm font-medium text-muted-foreground mb-2">Accent Color</p>
                            <div className="flex items-center justify-between">
                                {ACCENTS.map(acc => (
                                    <button
                                        key={acc.name}
                                        onClick={() => setAccent(acc.name as any)}
                                        className={`w-8 h-8 rounded-full ${acc.color} ${accent === acc.name ? 'ring-2 ring-offset-2 ring-ring ring-offset-background' : ''}`}
                                        aria-label={`Set accent color to ${acc.name}`}
                                    />
                                ))}
                            </div>
                        </div>
                        <div>
                            <p className="text-sm font-medium text-muted-foreground mb-2">Background</p>
                            <div className="flex items-center justify-between">
                                {BACKGROUNDS.map(bg => (
                                    <button
                                        key={bg.name}
                                        onClick={() => setBackgroundTheme(bg.name as any)}
                                        className={`w-8 h-8 rounded-full ${theme === 'light' ? bg.light : bg.dark} ${backgroundTheme === bg.name ? 'ring-2 ring-offset-2 ring-ring ring-offset-background' : 'ring-1 ring-border'}`}
                                        aria-label={`Set background to ${bg.name}`}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ThemeSwitcher;