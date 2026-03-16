import React, { useState, useEffect } from 'react';
import { useTransferData } from '../context/TransferContext';
import { formatRupiah, parseRupiahToNumber } from '../utils/formatters';
import { Save, RefreshCw, Trash2, XCircle, Upload } from 'lucide-react';
import { ConfirmModal } from './ui/ConfirmModal';
import toast from 'react-hot-toast';

const inputClass =
    'w-full px-3 py-2 rounded-xl border border-slate-200 bg-white/60 hover:bg-white focus:bg-white focus:ring-2 focus:ring-blue-400/30 focus:border-blue-400 focus:outline-none transition-all text-sm text-slate-700 font-medium';

const labelClass = 'block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1';

export const InputForm: React.FC = () => {
    const { addRecord, updateRecord, deleteRecord, selectedRecord, setSelectedRecord } = useTransferData();
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

    const emptyForm = {
        nama: '',
        kloter: '',
        departureDate: '',
        duration: '',
        route: '',
        tourLeader: '',
        mutowif: '',
        mutowifPhone: '',
        noHp: '',
        waqof1: '',
        waqof2: '',
        waqof3: '',
        badal1: '',
        badal2: '',
        transfer: '',
        tgl: '',
        transferProof: '',
    };

    const [formData, setFormData] = useState(emptyForm);

    useEffect(() => {
        if (selectedRecord) {
            setFormData({
                nama: selectedRecord.nama || '',
                kloter: selectedRecord.kloter || '',
                departureDate: selectedRecord.departureDate || '',
                duration: selectedRecord.duration || '',
                route: selectedRecord.route || '',
                tourLeader: selectedRecord.tourLeader || '',
                mutowif: selectedRecord.mutowif || '',
                mutowifPhone: selectedRecord.mutowifPhone || '',
                noHp: selectedRecord.noHp || '',
                waqof1: selectedRecord.waqof1 || '',
                waqof2: selectedRecord.waqof2 || '',
                waqof3: selectedRecord.waqof3 || '',
                badal1: selectedRecord.badal1 || '',
                badal2: selectedRecord.badal2 || '',
                transfer: formatRupiah(selectedRecord.transfer) || '',
                tgl: selectedRecord.tgl || '',
                transferProof: selectedRecord.transferProof || '',
            });
        } else {
            setFormData(emptyForm);
        }
    }, [selectedRecord]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        if (name === 'transfer') {
            // Allow user to type freely; format on blur instead
            const numValue = parseRupiahToNumber(value);
            setFormData(prev => ({ ...prev, transfer: value === '' ? '' : formatRupiah(numValue) }));
        } else {
            // For all other fields, just store the raw value — no transformation mid-type
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const resetForm = () => {
        setFormData(emptyForm);
        setSelectedRecord(null);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.nama || !formData.transfer) {
            toast.error('Nama Jamaah dan Nominal Transfer wajib diisi');
            return;
        }
        const payload = {
            nama: formData.nama,
            kloter: formData.kloter,
            departureDate: formData.departureDate,
            duration: formData.duration,
            route: formData.route,
            tourLeader: formData.tourLeader,
            mutowif: formData.mutowif,
            mutowifPhone: formData.mutowifPhone,
            noHp: formData.noHp,
            waqof1: formData.waqof1,
            waqof2: formData.waqof2,
            waqof3: formData.waqof3,
            badal1: formData.badal1,
            badal2: formData.badal2,
            transfer: parseRupiahToNumber(formData.transfer),
            tgl: formData.tgl,
            transferProof: formData.transferProof,
        };
        if (selectedRecord) {
            updateRecord(selectedRecord.id, payload);
            toast.success('Data berhasil diupdate');
        } else {
            addRecord(payload);
            toast.success('Data berhasil ditambahkan');
        }
        resetForm();
    };

    const confirmDelete = () => {
        if (selectedRecord) {
            deleteRecord(selectedRecord.id);
            toast.success('Data berhasil dihapus');
            resetForm();
        }
    };

    const sectionHeader = (color: string, label: string) => (
        <div className="flex items-center gap-2 mb-3 mt-1">
            <span className={`w-1 h-5 rounded-full ${color} inline-block shrink-0`}></span>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-widest">{label}</span>
        </div>
    );

    return (
        <>
            <form
                onSubmit={handleSubmit}
                className="overflow-y-auto max-h-[calc(100vh-220px)] pr-1 custom-scrollbar"
            >

                {/* ── Section 1: Informasi Jamaah ── */}
                <div className="mb-5">
                    {sectionHeader('bg-blue-500', 'Informasi Jamaah')}
                    <div className="grid grid-cols-2 gap-3">

                        <div className="col-span-2">
                            <label className={labelClass}>Nama Jamaah <span className="text-red-400">*</span></label>
                            <input type="text" name="nama" value={formData.nama} onChange={handleChange} placeholder="Nama Lengkap" className={inputClass} />
                        </div>

                        <div>
                            <label className={labelClass}>Kloter / Grup</label>
                            <input type="text" name="kloter" value={formData.kloter} onChange={handleChange} placeholder="Cth: KLOTER 12A" className={inputClass} />
                        </div>

                        <div>
                            <label className={labelClass}>Tgl Keberangkatan</label>
                            <input type="date" name="departureDate" value={formData.departureDate} onChange={handleChange} className={inputClass} />
                        </div>

                        <div>
                            <label className={labelClass}>Durasi (Hari)</label>
                            <input type="text" name="duration" value={formData.duration} onChange={handleChange} placeholder="Cth: 12" className={inputClass} />
                        </div>

                        <div>
                            <label className={labelClass}>Rute Perjalanan</label>
                            <input type="text" name="route" value={formData.route} onChange={handleChange} placeholder="Cth: JKT - MED" className={inputClass} />
                        </div>

                        <div className="col-span-2">
                            <label className={labelClass}>Tour Leader</label>
                            <input type="text" name="tourLeader" value={formData.tourLeader} onChange={handleChange} placeholder="Nama Tour Leader" className={inputClass} />
                        </div>

                        <div>
                            <label className={labelClass}>Mutowif</label>
                            <input type="text" name="mutowif" value={formData.mutowif} onChange={handleChange} placeholder="Nama Mutowif" className={inputClass} />
                        </div>

                        <div>
                            <label className={labelClass}>No. HP Mutowif</label>
                            <input type="tel" name="mutowifPhone" value={formData.mutowifPhone} onChange={handleChange} placeholder="0812-xxxx-xxxx" className={inputClass} />
                        </div>

                        <div className="col-span-2">
                            <label className={labelClass}>Nomor HP Jamaah</label>
                            <input type="tel" name="noHp" value={formData.noHp} onChange={handleChange} placeholder="0812-xxxx-xxxx" className={inputClass} />
                        </div>

                    </div>
                </div>

                <hr className="border-slate-100 my-4" />

                {/* ── Section 2: Daftar Waqof Masjidil Haram ── */}
                <div className="mb-5">
                    {sectionHeader('bg-amber-500', 'Daftar Waqof Masjidil Haram')}
                    <div className="flex flex-col gap-2.5">
                        <div>
                            <label className={labelClass}>Nama Waqof 1</label>
                            <input type="text" name="waqof1" value={formData.waqof1} onChange={handleChange} placeholder="Nama lengkap / almarhum" className={inputClass} />
                        </div>
                        <div>
                            <label className={labelClass}>Nama Waqof 2</label>
                            <input type="text" name="waqof2" value={formData.waqof2} onChange={handleChange} placeholder="Nama lengkap / almarhum" className={inputClass} />
                        </div>
                        <div>
                            <label className={labelClass}>Nama Waqof 3</label>
                            <input type="text" name="waqof3" value={formData.waqof3} onChange={handleChange} placeholder="Nama lengkap / almarhum" className={inputClass} />
                        </div>
                    </div>
                </div>

                <hr className="border-slate-100 my-4" />

                {/* ── Section 3: Daftar Badal Umroh ── */}
                <div className="mb-5">
                    {sectionHeader('bg-purple-500', "Daftar Badal Umroh")}
                    <div className="flex flex-col gap-2.5">
                        <div>
                            <label className={labelClass}>Nama Badal Umroh 1</label>
                            <input type="text" name="badal1" value={formData.badal1} onChange={handleChange} placeholder="Fulan bin Fulan" className={inputClass} />
                        </div>
                        <div>
                            <label className={labelClass}>Nama Badal Umroh 2</label>
                            <input type="text" name="badal2" value={formData.badal2} onChange={handleChange} placeholder="Fulanah binti Fulan" className={inputClass} />
                        </div>
                    </div>
                </div>

                <hr className="border-slate-100 my-4" />

                {/* ── Section 4: Informasi Transfer ── */}
                <div className="mb-5">
                    {sectionHeader('bg-emerald-500', 'Informasi Transfer')}
                    <div className="grid grid-cols-2 gap-3">

                        <div>
                            <label className={labelClass}>Tanggal Transfer</label>
                            <input type="date" name="tgl" value={formData.tgl} onChange={handleChange} className={inputClass} />
                        </div>

                        <div>
                            <label className={labelClass}>Jumlah Transfer (Rp) <span className="text-red-400">*</span></label>
                            <input
                                type="text"
                                name="transfer"
                                value={formData.transfer}
                                onChange={handleChange}
                                placeholder="Rp 0"
                                className={inputClass + ' font-bold'}
                            />
                        </div>

                        <div className="col-span-2">
                            <label className={labelClass}>Upload Bukti Transfer</label>
                            <label className="flex items-center gap-2 w-full px-3 py-2 rounded-xl border border-slate-200 bg-white/60 hover:bg-white cursor-pointer transition-all text-sm min-h-[38px]">
                                <Upload size={14} className="text-slate-400 shrink-0" />
                                <span className="text-slate-500 font-medium truncate">
                                    {formData.transferProof || 'Pilih File Bukti Transfer'}
                                </span>
                                <input
                                    type="file"
                                    name="transferProof"
                                    accept="image/*,.pdf"
                                    onChange={(e) => {
                                        const file = e.target.files?.[0];
                                        if (file) setFormData(prev => ({ ...prev, transferProof: file.name }));
                                    }}
                                    className="hidden"
                                />
                            </label>
                        </div>

                    </div>
                </div>

                {/* ── Action Buttons ── */}
                <div className="grid grid-cols-2 gap-3 pt-4 border-t border-slate-100 mt-2 sticky bottom-0 bg-white/80 backdrop-blur-md pb-2">
                    <button
                        type="submit"
                        className="col-span-2 flex items-center justify-center gap-2 bg-blue-600 text-white py-2.5 px-4 rounded-xl font-semibold shadow-md hover:bg-blue-700 hover:-translate-y-0.5 active:translate-y-0 transition-all"
                    >
                        {selectedRecord ? <><RefreshCw size={16} /> Perbarui Data</> : <><Save size={16} /> Simpan Data</>}
                    </button>

                    {selectedRecord && (
                        <button
                            type="button"
                            onClick={() => setIsDeleteModalOpen(true)}
                            className="flex items-center justify-center gap-2 bg-red-50 text-red-600 border border-red-200 py-2.5 px-4 rounded-xl font-medium hover:bg-red-100 transition-colors"
                        >
                            <Trash2 size={15} /> Hapus
                        </button>
                    )}

                    <button
                        type="button"
                        onClick={resetForm}
                        className={`flex items-center justify-center gap-2 bg-slate-50 text-slate-600 border border-slate-200 py-2.5 px-4 rounded-xl font-medium hover:bg-slate-100 transition-colors ${!selectedRecord ? 'col-span-2' : ''}`}
                    >
                        <XCircle size={15} /> Batal
                    </button>
                </div>

            </form>

            <ConfirmModal
                isOpen={isDeleteModalOpen}
                onClose={() => setIsDeleteModalOpen(false)}
                onConfirm={confirmDelete}
                title="Konfirmasi Hapus"
                message="Apakah Anda yakin ingin menghapus data ini? Tindakan ini tidak dapat dibatalkan."
            />
        </>
    );
};
