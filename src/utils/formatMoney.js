// Geçerli currency kodları mapping
const currencyMap = {
    '$': 'USD',
    '€': 'EUR',
    '£': 'GBP',
    '₺': 'TRY',
    'TL': 'TRY',
    'TRY': 'TRY',
    'USD': 'USD',
    'EUR': 'EUR',
    'GBP': 'GBP',
};

const normalizeCurrency = (currency) => {
    if (!currency) return 'TRY';

    const upperCurrency = currency.toString().toUpperCase().trim();

    // Eğer currency map'te varsa, normalize edilmiş halini kullan
    if (currencyMap[upperCurrency]) {
        return currencyMap[upperCurrency];
    }

    // Eğer currency sembolü ise, map'ten al
    if (currencyMap[currency]) {
        return currencyMap[currency];
    }

    // 3 harfli ISO currency kodu kontrolü (TRY, USD, EUR, vs.)
    if (/^[A-Z]{3}$/.test(upperCurrency)) {
        try {
            // Geçerli bir currency kodu mu kontrol et
            const testFormat = new Intl.NumberFormat('tr-TR', {
                style: 'currency',
                currency: upperCurrency,
            });
            return upperCurrency;
        } catch (e) {
            // Geçersizse TRY'ye dön
            return 'TRY';
        }
    }

    // Diğer durumlarda TRY kullan
    return 'TRY';
};

export const formatMoney = (amount, currency = 'TRY') => {
    const normalizedCurrency = normalizeCurrency(currency);
    const locale = normalizedCurrency === 'TRY' ? 'tr-TR' : 'en-US';

    if (amount === null || amount === undefined || isNaN(amount)) {
        return new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: normalizedCurrency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(0);
    }

    const numAmount = typeof amount === 'string' ? parseFloat(amount) : amount;

    if (isNaN(numAmount)) {
        return new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: normalizedCurrency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(0);
    }

    try {
        return new Intl.NumberFormat(locale, {
            style: 'currency',
            currency: normalizedCurrency,
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }).format(numAmount);
    } catch (error) {
        // Hata durumunda basit format kullan
        return `${normalizedCurrency} ${numAmount.toFixed(2)}`;
    }
};