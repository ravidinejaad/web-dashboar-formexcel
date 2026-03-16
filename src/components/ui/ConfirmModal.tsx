import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({ isOpen, onClose, onConfirm, title, message }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <div className="bg-white rounded-2xl w-full max-w-md shadow-float border border-slate-100 overflow-hidden scale-100 transition-transform">
                <div className="p-6">
                    <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 shrink-0">
                                <AlertTriangle size={20} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800">{title}</h3>
                        </div>
                        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 hover:bg-slate-100 p-1.5 rounded-lg transition-colors">
                            <X size={20} />
                        </button>
                    </div>
                    <p className="mt-4 text-slate-600 pl-13 leading-relaxed text-sm">
                        {message}
                    </p>
                    <div className="mt-8 flex items-center justify-end gap-3">
                        <button onClick={onClose} className="px-4 py-2.5 text-sm font-medium text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-xl transition-colors">
                            Batal
                        </button>
                        <button onClick={() => { onConfirm(); onClose(); }} className="px-4 py-2.5 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-[0_4px_12px_-4px_rgba(220,38,38,0.5)] transition-all">
                            Hapus Data
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
