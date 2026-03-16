import * as XLSX from 'xlsx';
import type { TransferRecord } from '../types';
import toast from 'react-hot-toast';

export const exportToExcel = (records: TransferRecord[], filename: string = 'Data_Jamaah_Umroh') => {
    if (records.length === 0) {
        toast.error('Gagal: Tidak ada data untuk diexport');
        return;
    }

    try {
        const exportData = records.map((record, index) => ({
            'NO': index + 1,
            'NAMA JAMAAH': record.nama,
            'KLOTER / GRUP': record.kloter,
            'TGL KEBERANGKATAN': record.departureDate,
            'DURASI (HARI)': record.duration,
            'RUTE': record.route,
            'TOUR LEADER': record.tourLeader,
            'MUTOWIF': record.mutowif,
            'NO HP MUTOWIF': record.mutowifPhone || '-',
            'NO HP JAMAAH': record.noHp || '-',
            'WAQOF 1': record.waqof1 || '-',
            'WAQOF 2': record.waqof2 || '-',
            'WAQOF 3': record.waqof3 || '-',
            'BADAL UMROH 1': record.badal1 || '-',
            'BADAL UMROH 2': record.badal2 || '-',
            'TANGGAL TRANSFER': record.tgl,
            'JUMLAH TRANSFER': record.transfer,
            'BUKTI TRANSFER': record.transferProof || '-',
        }));

        const worksheet = XLSX.utils.json_to_sheet(exportData);

        // Set column widths
        const wscols = [
            { wch: 5 },   // NO
            { wch: 25 },  // NAMA JAMAAH
            { wch: 15 },  // KLOTER
            { wch: 18 },  // TGL KEBERANGKATAN
            { wch: 12 },  // DURASI
            { wch: 20 },  // RUTE
            { wch: 20 },  // TOUR LEADER
            { wch: 20 },  // MUTOWIF
            { wch: 16 },  // HP MUTOWIF
            { wch: 16 },  // HP JAMAAH
            { wch: 25 },  // WAQOF 1
            { wch: 25 },  // WAQOF 2
            { wch: 25 },  // WAQOF 3
            { wch: 25 },  // BADAL 1
            { wch: 25 },  // BADAL 2
            { wch: 18 },  // TANGGAL TRANSFER
            { wch: 20 },  // JUMLAH TRANSFER
            { wch: 25 },  // BUKTI TRANSFER
        ];
        worksheet['!cols'] = wscols;

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Data Jamaah");

        const dateStr = new Date().toISOString().split('T')[0];
        XLSX.writeFile(workbook, `${filename}_${dateStr}.xlsx`);

        toast.success('Excel berhasil diexport');
    } catch (error: any) {
        console.error('Export error:', error);
        toast.error(`Gagal mengekspor: ${error.message || 'Terjadi kesalahan'}`);
    }
};

export const importFromExcel = async (
    file: File,
    onSuccess: (data: Omit<TransferRecord, 'id'>[]) => void
) => {
    return new Promise<void>((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (e) => {
            try {
                const data = e.target?.result;
                if (!data) throw new Error("No data readable");

                const workbook = XLSX.read(data, { type: 'array' });
                const sheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[sheetName];

                const jsonData: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1 });

                if (jsonData.length <= 1) {
                    toast.error('File Excel kosong atau tidak sesuai format');
                    return reject(new Error("Empty excel file"));
                }

                const headers = jsonData[0].map((h: any) => String(h).toUpperCase().trim());
                const records: Omit<TransferRecord, 'id'>[] = [];

                const namaIdx = headers.findIndex(h => h.includes('NAMA') && !h.includes('WAQOF') && !h.includes('BADAL') && !h.includes('MUTOWIF') && !h.includes('TOUR'));
                const kloterIdx = headers.findIndex(h => h.includes('KLOTER') || h.includes('GRUP'));
                const dateIdx = headers.findIndex(h => h.includes('KEBERANGKATAN'));
                const durationIdx = headers.findIndex(h => h.includes('DURASI') || h.includes('DURATION'));
                const routeIdx = headers.findIndex(h => h.includes('RUTE') || h.includes('ROUTE'));
                const leaderIdx = headers.findIndex(h => h.includes('TOUR LEADER') || h.includes('LEADER'));
                const mutowifIdx = headers.findIndex(h => h.includes('MUTOWIF') && !h.includes('HP') && !h.includes('NO'));
                const mutowifPhoneIdx = headers.findIndex(h => h.includes('HP MUTOWIF') || h.includes('HP') && h.includes('MUTOWIF'));
                const noHpIdx = headers.findIndex(h => (h.includes('HP JAMAAH') || h.includes('NO HP JAMAAH') || (h.includes('HP') && !h.includes('MUTOWIF'))));

                const waqof1Idx = headers.findIndex(h => h === 'WAQOF 1' || h.includes('WAQOF 1'));
                const waqof2Idx = headers.findIndex(h => h === 'WAQOF 2' || h.includes('WAQOF 2'));
                const waqof3Idx = headers.findIndex(h => h === 'WAQOF 3' || h.includes('WAQOF 3'));
                const badal1Idx = headers.findIndex(h => h.includes('BADAL') && (h.includes('1') || h === 'BADAL UMROH 1'));
                const badal2Idx = headers.findIndex(h => h.includes('BADAL') && (h.includes('2') || h === 'BADAL UMROH 2'));

                const tfDateIdx = headers.findIndex(h => h.includes('TANGGAL TRANSFER'));
                const transferIdx = headers.findIndex(h => h.includes('JUMLAH TRANSFER') || h.includes('NOMINAL'));
                const proofIdx = headers.findIndex(h => h.includes('BUKTI') || h.includes('PROOF'));

                for (let i = 1; i < jsonData.length; i++) {
                    const row = jsonData[i];
                    if (!row || row.length === 0) continue;
                    if (row.every(cell => cell === undefined || cell === null || cell === '')) continue;

                    let transfer = 0;
                    if (transferIdx !== -1 && row[transferIdx] !== undefined) {
                        const rawTf = String(row[transferIdx]);
                        transfer = parseInt(rawTf.replace(/[^0-9]/g, ''), 10) || 0;
                    }

                    records.push({
                        nama: namaIdx !== -1 && row[namaIdx] ? String(row[namaIdx]) : 'Unknown',
                        kloter: kloterIdx !== -1 && row[kloterIdx] ? String(row[kloterIdx]) : '',
                        departureDate: dateIdx !== -1 && row[dateIdx] ? String(row[dateIdx]) : '',
                        duration: durationIdx !== -1 && row[durationIdx] ? String(row[durationIdx]) : '',
                        route: routeIdx !== -1 && row[routeIdx] ? String(row[routeIdx]) : '',
                        tourLeader: leaderIdx !== -1 && row[leaderIdx] ? String(row[leaderIdx]) : '',
                        mutowif: mutowifIdx !== -1 && row[mutowifIdx] ? String(row[mutowifIdx]) : '',
                        mutowifPhone: mutowifPhoneIdx !== -1 && row[mutowifPhoneIdx] ? String(row[mutowifPhoneIdx]) : '',
                        noHp: noHpIdx !== -1 && row[noHpIdx] ? String(row[noHpIdx]) : '',
                        waqof1: waqof1Idx !== -1 && row[waqof1Idx] ? String(row[waqof1Idx]) : '',
                        waqof2: waqof2Idx !== -1 && row[waqof2Idx] ? String(row[waqof2Idx]) : '',
                        waqof3: waqof3Idx !== -1 && row[waqof3Idx] ? String(row[waqof3Idx]) : '',
                        badal1: badal1Idx !== -1 && row[badal1Idx] ? String(row[badal1Idx]) : '',
                        badal2: badal2Idx !== -1 && row[badal2Idx] ? String(row[badal2Idx]) : '',
                        tgl: tfDateIdx !== -1 && row[tfDateIdx] ? String(row[tfDateIdx]) : new Date().toISOString().split('T')[0],
                        transfer,
                        transferProof: proofIdx !== -1 && row[proofIdx] ? String(row[proofIdx]) : '',
                    });
                }

                if (records.length > 0) {
                    onSuccess(records.reverse());
                    toast.success(`Berhasil mengimpor ${records.length} data`);
                } else {
                    toast.error('Tidak ada data valid yang ditemukan');
                }
                resolve();
            } catch (error) {
                console.error('Import error:', error);
                toast.error('Gagal mengimpor file Excel: Format tidak valid');
                reject(error);
            }
        };

        reader.onerror = () => {
            toast.error('Gagal membaca file');
            reject(reader.error);
        };

        reader.readAsArrayBuffer(file);
    });
};
