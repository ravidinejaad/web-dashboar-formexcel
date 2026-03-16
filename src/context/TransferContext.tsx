import React, { createContext, useContext, useState, useEffect } from 'react';
import type { TransferRecord } from '../types';

interface TransferContextType {
    records: TransferRecord[];
    addRecord: (record: Omit<TransferRecord, 'id'>) => void;
    updateRecord: (id: string, record: Omit<TransferRecord, 'id'>) => void;
    deleteRecord: (id: string) => void;
    duplicateRecord: (id: string) => void;
    clearRecords: () => void;
    selectedRecord: TransferRecord | null;
    setSelectedRecord: (record: TransferRecord | null) => void;
}

const TransferContext = createContext<TransferContextType | undefined>(undefined);

/** Migrate old records that used waqofList/badalUmrohList to the new schema */
const migrateRecord = (rec: any): TransferRecord => ({
    id: rec.id ?? crypto.randomUUID(),
    nama: rec.nama ?? '',
    kloter: rec.kloter ?? '',
    departureDate: rec.departureDate ?? '',
    duration: rec.duration ?? '',
    route: rec.route ?? '',
    tourLeader: rec.tourLeader ?? '',
    mutowif: rec.mutowif ?? '',
    mutowifPhone: rec.mutowifPhone ?? '',
    noHp: rec.noHp ?? '',
    // Migrate old combined waqofList → waqof1 only; waqof2/3 empty
    waqof1: rec.waqof1 ?? (rec.waqofList ? String(rec.waqofList) : ''),
    waqof2: rec.waqof2 ?? '',
    waqof3: rec.waqof3 ?? '',
    // Migrate old combined badalUmrohList → badal1 only; badal2 empty
    badal1: rec.badal1 ?? (rec.badalUmrohList ? String(rec.badalUmrohList) : ''),
    badal2: rec.badal2 ?? '',
    transfer: typeof rec.transfer === 'number' ? rec.transfer : 0,
    tgl: rec.tgl ?? '',
    transferProof: rec.transferProof ?? '',
});

export const TransferProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [records, setRecords] = useState<TransferRecord[]>(() => {
        const saved = localStorage.getItem('transfer_records');
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                return Array.isArray(parsed) ? parsed.map(migrateRecord) : [];
            } catch (e) { return []; }
        }
        return [];
    });

    const [selectedRecord, setSelectedRecord] = useState<TransferRecord | null>(null);

    useEffect(() => {
        localStorage.setItem('transfer_records', JSON.stringify(records));
    }, [records]);

    const addRecord = (record: Omit<TransferRecord, 'id'>) => {
        const newRecord = { ...record, id: crypto.randomUUID() };
        setRecords(prev => [newRecord, ...prev]);
    };

    const updateRecord = (id: string, updatedRecord: Omit<TransferRecord, 'id'>) => {
        setRecords(prev => prev.map(rec => rec.id === id ? { ...updatedRecord, id } : rec));
        setSelectedRecord(null);
    };

    const deleteRecord = (id: string) => {
        setRecords(prev => prev.filter(r => r.id !== id));
        if (selectedRecord?.id === id) setSelectedRecord(null);
    };

    const duplicateRecord = (id: string) => {
        const recordToDuplicate = records.find(r => r.id === id);
        if (recordToDuplicate) {
            const { id: _, ...recordData } = recordToDuplicate;
            addRecord(recordData);
        }
    };

    const clearRecords = () => {
        setRecords([]);
        setSelectedRecord(null);
    };

    return (
        <TransferContext.Provider value={{ records, addRecord, updateRecord, deleteRecord, duplicateRecord, clearRecords, selectedRecord, setSelectedRecord }}>
            {children}
        </TransferContext.Provider>
    );
};

export const useTransferData = () => {
    const context = useContext(TransferContext);
    if (!context) throw new Error('useTransferData must be used within TransferProvider');
    return context;
};
