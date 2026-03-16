import ExcelJS from 'exceljs';
// @ts-ignore
import { saveAs } from 'file-saver';
import type { TransferRecord } from '../types';
import { formatRupiah } from './formatters';

// Card layout constants
const CARDS_PER_ROW = 3;
const CARD_HEIGHT = 32; // rows per card (TOTAL_ROWS)
const ROW_GUTTER = 2;   // blank rows between card rows

// Column start positions for each card in a row (1-indexed)
// Card 1: cols 1-4, Gutter: col 5, Card 2: cols 6-9, Gutter: col 10, Card 3: cols 11-14
const cardColStarts = [1, 6, 11];

import toast from 'react-hot-toast';

export const generateUmrohExcelCard = async (records: TransferRecord | TransferRecord[]) => {
    try {
        console.log('Generating Excel Card Template...', records);
        const recordsArray = Array.isArray(records) ? records : [records];

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Nexus Transfer System';
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet('Umroh Template', {
        pageSetup: {
            paperSize: 9, // A4
            orientation: 'portrait',
            fitToPage: true,
            margins: {
                left: 0.25, right: 0.25,
                top: 0.5, bottom: 0.5,
                header: 0.3, footer: 0.3
            }
        }
    });

    // Setup column widths to simulate 3 cards per row
    worksheet.columns = [
        { width: 3 }, { width: 12 }, { width: 2 }, { width: 18 },  // Card 1 (cols 1-4)
        { width: 2 },                                               // Gutter 1 (col 5)
        { width: 3 }, { width: 12 }, { width: 2 }, { width: 18 },  // Card 2 (cols 6-9)
        { width: 2 },                                               // Gutter 2 (col 10)
        { width: 3 }, { width: 12 }, { width: 2 }, { width: 18 }   // Card 3 (cols 11-14)
    ];

    // Helper: Draw a card at a specific start column and start row
    const drawCard = (startCol: number, startRow: number, indexLabel: string, record: TransferRecord) => {
        const endCol = startCol + 3;

        const thinBorder: Partial<ExcelJS.Borders> = {
            top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' }
        };

        const setBg = (row: number, argb: string) => {
            for (let c = startCol; c <= endCol; c++) {
                worksheet.getCell(row, c).fill = {
                    type: 'pattern', pattern: 'solid', fgColor: { argb }
                };
            }
        };

        const TOTAL_ROWS = 32;

        // Surround the entire card with a medium border
        for (let r = startRow; r <= startRow + TOTAL_ROWS; r++) {
            worksheet.getCell(r, startCol).border = { ...worksheet.getCell(r, startCol).border, left: { style: 'medium' } };
            worksheet.getCell(r, endCol).border = { ...worksheet.getCell(r, endCol).border, right: { style: 'medium' } };
        }
        for (let c = startCol; c <= endCol; c++) {
            worksheet.getCell(startRow, c).border = { ...worksheet.getCell(startRow, c).border, top: { style: 'medium' } };
            worksheet.getCell(startRow + TOTAL_ROWS, c).border = { ...worksheet.getCell(startRow + TOTAL_ROWS, c).border, bottom: { style: 'medium' } };
        }

        // Build waqof and badal text from individual fields
        const waqofText = [record.waqof1, record.waqof2, record.waqof3]
            .filter(v => v && v.trim())
            .map((name, i) => `${i + 1}. ${name}`)
            .join('\n') || '-';

        const badalText = [record.badal1, record.badal2]
            .filter(v => v && v.trim())
            .map((name, i) => `${i + 1}. ${name}`)
            .join('\n') || '-';

        let currentRow = startRow;

        // --- Header Title ---
        worksheet.mergeCells(currentRow, startCol, currentRow, endCol);
        const titleCell = worksheet.getCell(currentRow, startCol);
        titleCell.value = 'JAMAAH UMROH';
        titleCell.font = { bold: true, size: 14 };
        titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
        setBg(currentRow, 'FFD9E1F2'); // Light Blue
        currentRow++;

        // Space
        currentRow++;

        // --- Pilgrim Name (Large) ---
        worksheet.mergeCells(currentRow, startCol, currentRow + 1, endCol);
        const nameCell = worksheet.getCell(currentRow, startCol);
        nameCell.value = record.nama ? `${indexLabel}. ${record.nama.toUpperCase()}` : `${indexLabel}. -`;
        nameCell.font = { bold: true, size: 12 };
        nameCell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        currentRow += 2;

        worksheet.mergeCells(currentRow, startCol, currentRow, endCol);
        const hpCell = worksheet.getCell(currentRow, startCol);
        hpCell.value = record.noHp || '-';
        hpCell.font = { size: 10 };
        hpCell.alignment = { horizontal: 'center', vertical: 'middle' };
        currentRow++;

        // Space
        currentRow++;

        // --- Info Section ---
        const labelCol = startCol + 1;
        const valCol = startCol + 3;

        const writeInfoRow = (label: string, value: string, isFirst = false, isLast = false) => {
            worksheet.getCell(currentRow, labelCol).value = label;
            worksheet.getCell(currentRow, labelCol).font = { size: 9 };
            worksheet.getCell(currentRow, startCol + 2).value = ':';
            worksheet.getCell(currentRow, valCol).value = value;
            worksheet.getCell(currentRow, valCol).font = { bold: true, size: 9 };

            for (let c = labelCol; c <= valCol; c++) {
                const currentBorder = worksheet.getCell(currentRow, c).border || {};
                const tb: Partial<ExcelJS.Borders> = {
                    ...currentBorder,
                    left: c === labelCol ? { style: 'thin' } : currentBorder.left,
                    right: c === valCol ? { style: 'thin' } : currentBorder.right,
                    top: isFirst ? { style: 'thin' } : currentBorder.top,
                    bottom: isLast ? { style: 'thin' } : { style: 'dotted' }
                };
                worksheet.getCell(currentRow, c).border = tb;
            }
            currentRow++;
        };

        writeInfoRow('KEBERANGKATAN', record.departureDate || '-', true, false);
        writeInfoRow('PROGRAM', record.duration ? `${record.duration} Hari` : '-', false, false);
        writeInfoRow('RUTE', record.route || '-', false, false);
        writeInfoRow('TOUR LEADER', record.tourLeader || '-', false, false);
        writeInfoRow('MUTOWIF', record.mutowif || '-', false, false);
        writeInfoRow('KLOTER', record.kloter || '-', false, false);
        writeInfoRow('TGL TRANSFER', record.tgl || '-', false, true);

        // Space
        currentRow++;

        // --- Waqof Section ---
        worksheet.mergeCells(currentRow, startCol, currentRow, endCol);
        const waqofTitle = worksheet.getCell(currentRow, startCol);
        waqofTitle.value = 'DAFTAR NAMA WAQOF MASJIDIL HARAM';
        waqofTitle.font = { bold: true, size: 9 };
        waqofTitle.alignment = { horizontal: 'center', vertical: 'middle' };
        setBg(currentRow, 'FFFCE4D6'); // Light Orange
        for (let c = startCol; c <= endCol; c++) worksheet.getCell(currentRow, c).border = thinBorder;
        currentRow++;

        worksheet.mergeCells(currentRow, startCol, currentRow + 2, endCol);
        const waqofTextCell = worksheet.getCell(currentRow, startCol);
        waqofTextCell.value = waqofText;
        waqofTextCell.font = { size: 9 };
        waqofTextCell.alignment = { vertical: 'top', wrapText: true };
        for (let c = startCol; c <= endCol; c++) {
            worksheet.getCell(currentRow, c).border = { left: thinBorder.left, right: thinBorder.right };
            worksheet.getCell(currentRow + 2, c).border = { left: thinBorder.left, right: thinBorder.right, bottom: thinBorder.bottom };
        }
        currentRow += 3;

        // --- Badal Section ---
        worksheet.mergeCells(currentRow, startCol, currentRow, endCol);
        const badalTitle = worksheet.getCell(currentRow, startCol);
        badalTitle.value = "DAFTAR BA'DAL UMROH";
        badalTitle.font = { bold: true, size: 9 };
        badalTitle.alignment = { horizontal: 'center', vertical: 'middle' };
        setBg(currentRow, 'FFE2EFDA'); // Light Green
        for (let c = startCol; c <= endCol; c++) worksheet.getCell(currentRow, c).border = thinBorder;
        currentRow++;

        worksheet.mergeCells(currentRow, startCol, currentRow + 3, endCol);
        const badalTextCell = worksheet.getCell(currentRow, startCol);
        badalTextCell.value = badalText;
        badalTextCell.font = { size: 9 };
        badalTextCell.alignment = { vertical: 'top', wrapText: true };
        for (let r = currentRow; r <= currentRow + 3; r++) {
            worksheet.getCell(r, startCol).border = { left: { style: 'thin' } };
            worksheet.getCell(r, endCol).border = { right: { style: 'thin' } };
        }
        for (let c = startCol; c <= endCol; c++) {
            worksheet.getCell(currentRow + 3, c).border = { ...worksheet.getCell(currentRow + 3, c).border, bottom: { style: 'thin' } };
        }
        currentRow += 4;

        // Space
        currentRow++;

        // --- Payment Details ---
        worksheet.mergeCells(currentRow, startCol, currentRow, endCol);
        worksheet.getColumn(1).width = 25;
        worksheet.getRow(currentRow).height = 35;
        const paymentLabel = worksheet.getCell(currentRow, startCol);
        paymentLabel.value = `Biaya Perlengkapan, Handling & Mutowif Setempat (${formatRupiah(record.transfer) || 'Rp 0'}) / Jamaah, Transfer Ke :`;
        paymentLabel.font = { bold: true, size: 8 };
        paymentLabel.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
        currentRow++;

        worksheet.mergeCells(currentRow, startCol, currentRow, endCol);
        const bankTitle = worksheet.getCell(currentRow, startCol);
        bankTitle.value = 'BANK SYARIAH INDONESIA (BSI)';
        bankTitle.font = { bold: true, size: 9 };
        bankTitle.alignment = { horizontal: 'center', vertical: 'middle' };
        currentRow++;

        worksheet.mergeCells(currentRow, startCol, currentRow, endCol);
        const accInfo = worksheet.getCell(currentRow, startCol);
        accInfo.value = '711.455.5134 - A/n Nexus Travel';
        accInfo.font = { bold: true, size: 10 };
        accInfo.alignment = { horizontal: 'center', vertical: 'middle' };
        currentRow++;

        // Space
        currentRow++;

        worksheet.mergeCells(currentRow, startCol, currentRow + 1, endCol);
        const proofInfo = worksheet.getCell(currentRow, startCol);
        proofInfo.value = record.transferProof || 'Bukti Transfer harap disertakan';
        proofInfo.font = { italic: true, size: 8, color: { argb: 'FF555555' } };
        proofInfo.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true };
    };

    // Lay out all records in a grid of 3 cards per row
    recordsArray.forEach((record, i) => {
        const rowIndex = Math.floor(i / CARDS_PER_ROW);   // which card-row (0-based)
        const colIndex = i % CARDS_PER_ROW;               // which column in that row (0-based)

        const startCol = cardColStarts[colIndex];
        const startRow = 1 + rowIndex * (CARD_HEIGHT + ROW_GUTTER);

        drawCard(startCol, startRow, String(i + 1), record);
    });

        console.log('Writing Excel buffer...');
        const buffer = await workbook.xlsx.writeBuffer();
        console.log('Excel buffer generated, length:', buffer.byteLength);
        
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });

        const firstName = recordsArray[0]?.nama?.replace(/\s+/g, '_') || 'Jamaah';
        const suffix = recordsArray.length > 1 ? `_+${recordsArray.length - 1}lainnya` : '';
        const fileName = `Template_Umroh_${firstName}${suffix}.xlsx`;
        
        console.log('Triggering download for:', fileName);
        saveAs(blob, fileName);
    } catch (error: any) {
        console.error('Error generating Excel template:', error);
        toast.error(`Gagal Export: ${error.message || 'Unknown error'}`);
        throw error; // Re-throw for toast.promise in DataTable
    }
};
