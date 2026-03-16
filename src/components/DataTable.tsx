import React, { useState, useMemo } from 'react';
import { useTransferData } from '../context/TransferContext';
import { formatRupiah } from '../utils/formatters';
import { Edit2, Trash2, ArrowUpDown, Search, ChevronLeft, ChevronRight, FileSpreadsheet, FileDown, Copy } from 'lucide-react';
import type { TransferRecord } from '../types';
import { ConfirmModal } from './ui/ConfirmModal';
import { generateUmrohExcelCard } from '../utils/umrohExcelTemplate';
import toast from 'react-hot-toast';

type SortConfig = { key: keyof TransferRecord | null; direction: 'asc' | 'desc' };

export const DataTable: React.FC = () => {
    const { records, deleteRecord, duplicateRecord, clearRecords, setSelectedRecord, selectedRecord } = useTransferData();
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<SortConfig>({ key: 'tgl', direction: 'desc' });
    const [currentPage, setCurrentPage] = useState(1);
    const [recordToDelete, setRecordToDelete] = useState<string | null>(null);
    const [showClearConfirm, setShowClearConfirm] = useState(false);
    const itemsPerPage = 8;

    // Search filter
    const filteredRecords = useMemo(() => {
        if (!searchTerm) return records;
        const lowerSearch = searchTerm.toLowerCase();
        return records.filter(record =>
            record.nama.toLowerCase().includes(lowerSearch) ||
            record.kloter.toLowerCase().includes(lowerSearch) ||
            record.noHp.includes(lowerSearch)
        );
    }, [records, searchTerm]);

    // Sort logic
    const sortedRecords = useMemo(() => {
        const sortableItems = [...filteredRecords];
        if (sortConfig.key !== null) {
            sortableItems.sort((a, b) => {
                if (a[sortConfig.key!] < b[sortConfig.key!]) {
                    return sortConfig.direction === 'asc' ? -1 : 1;
                }
                if (a[sortConfig.key!] > b[sortConfig.key!]) {
                    return sortConfig.direction === 'asc' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [filteredRecords, sortConfig]);

    // Pagination
    const totalPages = Math.ceil(sortedRecords.length / itemsPerPage) || 1;
    const paginatedRecords = sortedRecords.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const requestSort = (key: keyof TransferRecord) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const confirmDelete = () => {
        if (recordToDelete) {
            deleteRecord(recordToDelete);
            toast.success('Data transfer berhasil dihapus');
            setRecordToDelete(null);
        }
    };

    const headers: { key: keyof TransferRecord, label: string, align?: 'left' | 'right' | 'center' }[] = [
        { key: 'nama', label: 'NAMA JAMAAH' },
        { key: 'kloter', label: 'KLOTER' },
        { key: 'departureDate', label: 'KEBERANGKATAN' },
        { key: 'duration', label: 'DURASI' },
        { key: 'route', label: 'RUTE' },
        { key: 'tourLeader', label: 'TOUR LEADER' },
        { key: 'mutowif', label: 'MUTOWIF' },
        { key: 'mutowifPhone', label: 'HP MUTOWIF' },
        { key: 'noHp', label: 'NO HP JAMAAH' },
        { key: 'waqof1', label: 'WAQOF 1' },
        { key: 'waqof2', label: 'WAQOF 2' },
        { key: 'waqof3', label: 'WAQOF 3' },
        { key: 'badal1', label: 'BADAL UMROH 1' },
        { key: 'badal2', label: 'BADAL UMROH 2' },
        { key: 'tgl', label: 'TGL TRANSFER' },
        { key: 'transfer', label: 'JUMLAH TRANSFER', align: 'right' },
        { key: 'transferProof', label: 'BUKTI TRANSFER' },
    ];

    // Number of data columns (for empty state colSpan)
    const totalCols = headers.length + 1; // +1 for AKSI column

    return (
        <div className="flex flex-col h-full bg-white p-2 rounded-xl">
            {/* Search Input */}
            <div className="mb-4 flex items-center gap-3 justify-between">
                {/* Bulk actions */}
                <div className="flex items-center gap-2 shrink-0">
                    <button
                        disabled={filteredRecords.length === 0}
                        onClick={() => {
                            toast.promise(generateUmrohExcelCard(filteredRecords), {
                                loading: 'Menyiapkan Template Excel...',
                                success: `Berhasil membuat Template untuk ${filteredRecords.length} jamaah`,
                                error: 'Gagal membuat file Excel'
                            });
                        }}
                        className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl hover:bg-emerald-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        title="Export semua data yang ditampilkan ke Template Excel"
                    >
                        <FileDown size={15} />
                        Export Template ({filteredRecords.length})
                    </button>

                    <button
                        disabled={records.length === 0}
                        onClick={() => setShowClearConfirm(true)}
                        className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-red-600 bg-red-50 border border-red-100 rounded-xl hover:bg-red-100 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                        title="Hapus semua data jamaah"
                    >
                        <Trash2 size={15} />
                        <span>Hapus Semua</span>
                    </button>
                </div>

                {/* Search */}
                <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 shadow-sm w-full max-w-sm">
                    <Search size={16} className="text-slate-400 mr-2 shrink-0" />
                    <input
                        type="text"
                        placeholder="Cari nama, kloter, atau no HP..."
                        className="w-full text-sm outline-none bg-transparent font-medium"
                        value={searchTerm}
                        onChange={e => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                    />
                </div>
            </div>

            {/* Table Area */}
            <div className="flex-1 overflow-x-auto rounded-xl border border-slate-200 shadow-sm relative hide-scrollbar pb-2">
                <table className="w-full text-left border-collapse min-w-[2400px]">
                    <thead>
                        <tr className="bg-slate-100/80 border-b border-slate-200 text-slate-500 font-semibold text-[11px] uppercase tracking-wider sticky top-0 z-10 backdrop-blur-sm">
                            {headers.map(header => (
                                <th key={header.key}
                                    className={`px-4 py-3.5 cursor-pointer hover:bg-slate-200/50 transition-colors ${header.align === 'right' ? 'text-right' : 'text-left'}`}
                                    onClick={() => requestSort(header.key)}
                                >
                                    <div className={`flex items-center gap-1.5 ${header.align === 'right' ? 'justify-end' : ''}`}>
                                        {header.label}
                                        <ArrowUpDown size={12} className={sortConfig.key === header.key ? 'text-primary' : 'text-slate-300'} />
                                    </div>
                                </th>
                            ))}
                            <th className="px-4 py-3.5 text-center w-24">AKSI</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {paginatedRecords.length > 0 ? (
                            paginatedRecords.map((record, index) => (
                                <tr
                                    key={record.id}
                                    className={`group transition-colors duration-200 hover:bg-primary/5 ${selectedRecord?.id === record.id ? 'bg-primary/10' : index % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}
                                >
                                    <td className="px-4 py-3 text-[14px] text-slate-800 font-semibold whitespace-nowrap">{record.nama}</td>
                                    <td className="px-4 py-3 text-[13px] text-slate-500 max-w-[150px] truncate" title={record.kloter}>{record.kloter || '-'}</td>
                                    <td className="px-4 py-3 text-[13px] text-slate-500 font-medium whitespace-nowrap">{record.departureDate || '-'}</td>
                                    <td className="px-4 py-3 text-[13px] text-slate-500 font-medium whitespace-nowrap">{record.duration ? `${record.duration} hari` : '-'}</td>
                                    <td className="px-4 py-3 text-[13px] text-slate-500 font-medium whitespace-nowrap">{record.route || '-'}</td>
                                    <td className="px-4 py-3 text-[13px] text-slate-500 max-w-[150px] truncate" title={record.tourLeader}>{record.tourLeader || '-'}</td>
                                    <td className="px-4 py-3 text-[13px] text-slate-500 max-w-[150px] truncate" title={record.mutowif}>{record.mutowif || '-'}</td>
                                    <td className="px-4 py-3 text-[13px] text-slate-600 whitespace-nowrap">{record.mutowifPhone || '-'}</td>
                                    <td className="px-4 py-3 text-[13px] text-slate-600 whitespace-nowrap">{record.noHp || '-'}</td>
                                    <td className="px-4 py-3 text-[13px] text-slate-500 max-w-[160px] truncate" title={record.waqof1}>{record.waqof1 || '-'}</td>
                                    <td className="px-4 py-3 text-[13px] text-slate-500 max-w-[160px] truncate" title={record.waqof2}>{record.waqof2 || '-'}</td>
                                    <td className="px-4 py-3 text-[13px] text-slate-500 max-w-[160px] truncate" title={record.waqof3}>{record.waqof3 || '-'}</td>
                                    <td className="px-4 py-3 text-[13px] text-slate-500 max-w-[160px] truncate" title={record.badal1}>{record.badal1 || '-'}</td>
                                    <td className="px-4 py-3 text-[13px] text-slate-500 max-w-[160px] truncate" title={record.badal2}>{record.badal2 || '-'}</td>
                                    <td className="px-4 py-3 text-[13px] text-slate-500 font-medium whitespace-nowrap">{record.tgl || '-'}</td>
                                    <td className="px-4 py-3 text-[14px] text-slate-800 font-bold text-right whitespace-nowrap">{formatRupiah(record.transfer)}</td>
                                    <td className="px-4 py-3 text-[13px] text-slate-500 max-w-[150px] truncate" title={record.transferProof}>{record.transferProof || '-'}</td>
                                    <td className="px-4 py-3 text-[13px] text-center whitespace-nowrap">
                                        <div className="flex justify-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => {
                                                    toast.promise(generateUmrohExcelCard(record), {
                                                        loading: 'Menyiapkan Template Excel...',
                                                        success: 'Berhasil membuat Template Umroh',
                                                        error: 'Gagal membuat file Excel'
                                                    });
                                                }}
                                                className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                                title="Buat Template Excel"
                                            >
                                                <FileSpreadsheet size={15} />
                                            </button>
                                            <button
                                                onClick={() => {
                                                    duplicateRecord(record.id);
                                                    toast.success('Data berhasil diduplikasi');
                                                }}
                                                className="p-1.5 text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                                title="Duplikat Data"
                                            >
                                                <Copy size={15} />
                                            </button>
                                            <button
                                                onClick={() => setSelectedRecord(record)}
                                                className="p-1.5 text-primary hover:bg-primary/10 rounded-lg transition-colors"
                                                title="Edit Data"
                                            >
                                                <Edit2 size={15} />
                                            </button>
                                            <button
                                                onClick={() => setRecordToDelete(record.id)}
                                                className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Hapus Data"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan={totalCols} className="px-4 py-16 text-center text-slate-400">
                                    <div className="flex flex-col items-center justify-center gap-3">
                                        <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mb-2">
                                            <Search size={24} className="text-slate-300" />
                                        </div>
                                        <p className="font-medium text-slate-500">Belum ada data jamaah</p>
                                        <p className="text-xs text-slate-400">Isi formulir di sebelah kiri untuk menambahkan data baru</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="mt-4 flex flex-col sm:flex-row gap-4 items-center justify-between pt-2 border-t border-slate-100">
                <span className="text-xs text-slate-400 font-medium tracking-wide">
                    Menampilkan <span className="text-slate-700">{paginatedRecords.length}</span> dari <span className="text-slate-700">{filteredRecords.length}</span> total data
                </span>

                <div className="flex items-center gap-1">
                    <button
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors border border-transparent hover:border-slate-200"
                    >
                        <ChevronLeft size={16} />
                    </button>

                    <div className="text-xs font-semibold text-slate-600 px-3 bg-slate-50 py-1.5 rounded-md border border-slate-100">
                        Halaman {currentPage} dari {totalPages}
                    </div>

                    <button
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors border border-transparent hover:border-slate-200"
                    >
                        <ChevronRight size={16} />
                    </button>
                </div>
            </div>

            <ConfirmModal
                isOpen={!!recordToDelete}
                onClose={() => setRecordToDelete(null)}
                onConfirm={confirmDelete}
                title="Konfirmasi Hapus"
                message="Apakah Anda yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan."
            />

            <ConfirmModal
                isOpen={showClearConfirm}
                onClose={() => setShowClearConfirm(false)}
                onConfirm={() => {
                    clearRecords();
                    toast.success('Semua data berhasil dihapus');
                    setShowClearConfirm(false);
                }}
                title="Hapus Semua Data"
                message="Apakah Anda yakin ingin menghapus SELURUH data jamaah? Tindakan ini bersifat permanen dan tidak dapat dibatalkan."
            />
        </div>
    );
};
