export interface ParsedTransaction {
    type: 'income' | 'expense';
    amount: number;
    bankName: string;
    description: string;
    rawSms: string;
}

export const parseSms = (text: string): ParsedTransaction | null => {
    const lowerText = text.toLowerCase();

    // CBE (Commercial Bank of Ethiopia) Patterns
    if (lowerText.includes('credited with') || lowerText.includes('debited with')) {
        const amountMatch = text.match(/([\d,]+\.?\mid?[\d]{0,2})\s*ETB/i);
        const amount = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, '')) : 0;
        const type = lowerText.includes('credited with') ? 'income' : 'expense';

        return {
            type,
            amount,
            bankName: 'CBE',
            description: type === 'income' ? 'CBE Deposit' : 'CBE Payment',
            rawSms: text
        };
    }

    // Telebirr Patterns
    if (lowerText.includes('telebirr') || lowerText.includes('received') || lowerText.includes('paid')) {
        const amountMatch = text.match(/([\d,]+\.?\mid?[\d]{0,2})\s*ETB/i);
        const amount = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, '')) : 0;

        let type: 'income' | 'expense' = 'expense';
        if (lowerText.includes('received') || lowerText.includes('credited')) {
            type = 'income';
        }

        return {
            type,
            amount,
            bankName: 'Telebirr',
            description: type === 'income' ? 'Telebirr Received' : 'Telebirr Paid',
            rawSms: text
        };
    }

    // Dashen Bank / Amole Patterns
    if (lowerText.includes('dashen') || lowerText.includes('amole')) {
        const amountMatch = text.match(/([\d,]+\.?\mid?[\d]{0,2})\s*ETB/i);
        const amount = amountMatch ? parseFloat(amountMatch[1].replace(/,/g, '')) : 0;
        const type = (lowerText.includes('credit') || lowerText.includes('received')) ? 'income' : 'expense';

        return {
            type,
            amount,
            bankName: 'Dashen Bank',
            description: type === 'income' ? 'Dashen Deposit' : 'Dashen Payment',
            rawSms: text
        };
    }

    return null;
};
