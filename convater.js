// Exchange rates (in a real app, you'd fetch these from an API)
const exchangeRates = {
    USD: { EUR: 0.85, GBP: 0.73, JPY: 110.0, AUD: 1.35, CAD: 1.25, CHF: 0.92, CNY: 6.45, INR: 82.0, KRW: 1180.0, SGD: 1.35, HKD: 7.80 },
    EUR: { USD: 1.18, GBP: 0.86, JPY: 129.0, AUD: 1.59, CAD: 1.47, CHF: 1.08, CNY: 7.59, INR: 96.5, KRW: 1390.0, SGD: 1.59, HKD: 9.18 },
    GBP: { USD: 1.37, EUR: 1.16, JPY: 150.0, AUD: 1.85, CAD: 1.71, CHF: 1.26, CNY: 8.83, INR: 112.3, KRW: 1616.0, SGD: 1.85, HKD: 10.69 },
    JPY: { USD: 0.0091, EUR: 0.0077, GBP: 0.0067, AUD: 0.012, CAD: 0.011, CHF: 0.0084, CNY: 0.059, INR: 0.75, KRW: 10.7, SGD: 0.012, HKD: 0.071 },
    AUD: { USD: 0.74, EUR: 0.63, GBP: 0.54, JPY: 81.5, CAD: 0.93, CHF: 0.68, CNY: 4.78, INR: 60.7, KRW: 874.0, SGD: 1.00, HKD: 5.78 },
    CAD: { USD: 0.80, EUR: 0.68, GBP: 0.58, JPY: 88.0, AUD: 1.08, CHF: 0.74, CNY: 5.16, INR: 65.6, KRW: 944.0, SGD: 1.08, HKD: 6.24 },
    CHF: { USD: 1.09, EUR: 0.93, GBP: 0.79, JPY: 119.6, AUD: 1.47, CAD: 1.36, CNY: 7.03, INR: 89.4, KRW: 1286.0, SGD: 1.47, HKD: 8.50 },
    CNY: { USD: 0.155, EUR: 0.132, GBP: 0.113, JPY: 17.05, AUD: 0.209, CAD: 0.194, CHF: 0.142, INR: 12.71, KRW: 183.0, SGD: 0.209, HKD: 1.21 },
    INR: { USD: 0.012, EUR: 0.010, GBP: 0.0089, JPY: 1.34, AUD: 0.016, CAD: 0.015, CHF: 0.011, CNY: 0.079, KRW: 14.4, SGD: 0.016, HKD: 0.095 },
    KRW: { USD: 0.00085, EUR: 0.00072, GBP: 0.00062, JPY: 0.093, AUD: 0.0011, CAD: 0.0011, CHF: 0.00078, CNY: 0.0055, INR: 0.069, SGD: 0.0011, HKD: 0.0066 },
    SGD: { USD: 0.74, EUR: 0.63, GBP: 0.54, JPY: 81.5, AUD: 1.00, CAD: 0.93, CHF: 0.68, CNY: 4.78, INR: 60.7, KRW: 874.0, HKD: 5.78 },
    HKD: { USD: 0.128, EUR: 0.109, GBP: 0.094, JPY: 14.1, AUD: 0.173, CAD: 0.160, CHF: 0.118, CNY: 0.826, INR: 10.5, KRW: 151.0, SGD: 0.173 }
};

const form = document.getElementById('currencyForm');
const amountInput = document.getElementById('amount');
const fromSelect = document.getElementById('fromCurrency');
const toSelect = document.getElementById('toCurrency');
const swapButton = document.getElementById('swapButton');
const convertBtn = document.getElementById('convertBtn');
const clearBtn = document.getElementById('clearBtn');
const resultSection = document.getElementById('resultSection');
const resultText = document.getElementById('resultText');
const errorMessage = document.getElementById('errorMessage');
const updateTime = document.getElementById('updateTime');

// Convert currency function
function convertCurrency(amount, from, to) {
    if (from === to) return amount;
    // If converting from USD
    if (from === 'USD' && exchangeRates[from][to]) {
        return amount * exchangeRates[from][to];
    }
    // If converting to USD
    if (to === 'USD' && exchangeRates[from] && exchangeRates[from][to]) {
        return amount * exchangeRates[from][to];
    }
    // For other conversions, go through USD
    if (exchangeRates[from] && exchangeRates[from]['USD'] && exchangeRates['USD'][to]) {
        const usdAmount = amount * exchangeRates[from]['USD'];
        return usdAmount * exchangeRates['USD'][to];
    }
    // Direct conversion if available
    if (exchangeRates[from] && exchangeRates[from][to]) {
        return amount * exchangeRates[from][to];
    }
    throw new Error('Conversion rate not available');
}

// Format number with commas
function formatNumber(num) {
    return new Intl.NumberFormat('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(num);
}

// Handle form submission
form.addEventListener('submit', function(e) {
    e.preventDefault();
    const amount = parseFloat(amountInput.value);
    const from = fromSelect.value;
    const to = toSelect.value;
    if (!amount || amount <= 0) {
        showError('Please enter a valid amount');
        return;
    }
    // Show loading state
    convertBtn.innerHTML = '<span class="spinner"></span> Converting...';
    convertBtn.disabled = true;
    setTimeout(() => {
        try {
            const convertedAmount = convertCurrency(amount, from, to);
            const formattedResult = formatNumber(convertedAmount);
            resultText.textContent = `${formatNumber(amount)} ${from} = ${formattedResult} ${to}`;
            resultSection.classList.add('show-result');
            hideError();
            updateLastUpdated();
        } catch (error) {
            showError('Conversion failed. Please try again.');
        } finally {
            convertBtn.innerHTML = 'Convert';
            convertBtn.disabled = false;
        }
    }, 500); // Simulate API delay
});

// Handle clear button
clearBtn.addEventListener('click', function() {
    amountInput.value = '';
    fromSelect.value = 'USD';
    toSelect.value = 'INR';
    resultText.textContent = 'Enter amount and click Convert';
    resultSection.classList.remove('show-result');
    hideError();
    updateTime.textContent = 'Ready to convert';
});

// Handle swap button
swapButton.addEventListener('click', function() {
    const fromValue = fromSelect.value;
    const toValue = toSelect.value;
    fromSelect.value = toValue;
    toSelect.value = fromValue;
    // If there's already a result, recalculate
    if (amountInput.value && resultSection.classList.contains('show-result')) {
        form.dispatchEvent(new Event('submit'));
    }
});

// Show error message
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
    resultSection.classList.remove('show-result');
}

// Hide error message
function hideError() {
    errorMessage.style.display = 'none';
}

// Update last updated time
function updateLastUpdated() {
    const now = new Date();
    const options = { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: true
    };
    updateTime.textContent = now.toLocaleDateString('en-US', options);
}

// Auto-convert on amount input change (with debounce)
let debounceTimer;
amountInput.addEventListener('input', function() {
    if (!this.value) {
        resultText.textContent = 'Enter amount and click Convert';
        resultSection.classList.remove('show-result');
        return;
    }
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
        if (this.value && parseFloat(this.value) > 0) {
            form.dispatchEvent(new Event('submit'));
        }
    }, 1000);
});

// Initialize with example conversion
window.addEventListener('load', function() {
    amountInput.value = '100';
    setTimeout(() => {
        form.dispatchEvent(new Event('submit'));
    }, 500);
});
