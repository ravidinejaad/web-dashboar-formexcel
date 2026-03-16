import React, { useRef } from 'react';
import { Download, Upload, User, LayoutDashboard } from 'lucide-react';
import { useTransferData } from '../context/TransferContext';
import { exportToExcel, importFromExcel } from '../utils/excel';

export const HeaderNavbar: React.FC = () => {
    const { records, addRecord } = useTransferData();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleExport = () => {
        exportToExcel(records);
    };

    const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        try {
            await importFromExcel(file, (importedRecords) => {
                importedRecords.forEach(record => addRecord(record));
            });
        } finally {
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    return (
        <header className="glass sticky top-0 z-50 w-full px-6 py-4 rounded-2xl mt-4 mb-8 flex items-center justify-between">
            {/* Brand / Logo */}
            <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center shadow-inner-soft">
                    <LayoutDashboard size={24} />
                </div>
                <div className="flex flex-col">
                    <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent m-0">
                        Admin Dashboard
                    </h1>

                    <span className="text-xs text-slate-500 font-medium tracking-wide">Dashboard</span>
                </div>
            </div>

            {/* Actions & Profile */}
            <div className="flex items-center gap-4">
                <div className="hidden sm:flex items-center bg-white rounded-xl p-1 shadow-sm border border-slate-100">
                    <button
                        onClick={handleExport}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-primary hover:bg-primary/5 rounded-lg transition-colors"
                    >
                        <Download size={16} />
                        <span>Eksport</span>
                    </button>
                    <div className="w-[1px] h-4 bg-slate-200 mx-1"></div>
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleImport}
                        accept=".xlsx, .xls"
                        className="hidden"
                    />
                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                    >
                        <Upload size={16} />
                        <span>Import</span>
                    </button>
                </div>

                <div className="w-10 h-10 rounded-full bg-slate-100 border-2 border-white shadow-sm flex items-center justify-center text-slate-400 cursor-pointer hover:bg-slate-200 transition-colors">
                    <User size={20} />
                </div>
            </div>
        </header>
    );
};
