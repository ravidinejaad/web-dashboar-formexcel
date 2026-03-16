export const formatRupiah = (value: number | string): string => {
    if (!value && value !== 0) return '';
    const amount = typeof value === 'string' ? parseFloat(value.replace(/[^0-9.-]+/g, '')) : value;

    if (isNaN(amount)) return '';

    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(amount);
};

export const parseRupiahToNumber = (value: string): number => {
    if (!value) return 0;
    // Remove all non-numeric characters
    const cleanString = value.replace(/[^0-9]/g, '');
    return parseInt(cleanString, 10) || 0;
};

export const formatPhoneNumber = (value: string): string => {
    if (!value) return '';

    // Remove all non-digits
    const cleaned = value.replace(/\D/g, '');

    // Basic formatting: if starts with 0 or 62 or +62
    let formatted = cleaned;
    if (formatted.startsWith('62')) {
        formatted = '0' + formatted.substring(2);
    }

    // Group numbers for readability: 0812-3456-7890
    const match = formatted.match(/^(\d{4})(\d{4})(\d{4,5})$/);
    if (match) {
        return `${match[1]}-${match[2]}-${match[3]}`;
    }

    // Partial formatting
    if (formatted.length > 8) {
        return formatted.replace(/^(\d{4})(\d{4})(.*)$/, '$1-$2-$3');
    } else if (formatted.length > 4) {
        return formatted.replace(/^(\d{4})(.*)$/, '$1-$2');
    }

    return formatted;
};

export const validatePhoneNumber = (value: string): boolean => {
    const cleaned = value.replace(/\D/g, '');
    // Length should be between 10 and 13 digits for Indonesian numbers
    return cleaned.length >= 10 && cleaned.length <= 13;
};
