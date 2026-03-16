export interface TransferRecord {
    id: string;

    // Pilgrim Information
    nama: string;
    kloter: string;
    departureDate: string;
    duration: string;
    route: string;
    tourLeader: string;
    mutowif: string;
    mutowifPhone: string;
    noHp: string; // Jamaah's phone number

    // Religious Tasks - Waqof
    waqof1: string;
    waqof2: string;
    waqof3: string;

    // Religious Tasks - Badal Umroh
    badal1: string;
    badal2: string;

    // Transfer Information
    transfer: number;
    tgl: string; // Transfer Date
    transferProof: string;
}

export interface Settings {
    darkMode: boolean;
}
