// =====================================================
// Market Forecast JavaScript
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    initCropOptions();
    initHistoricalChart();
    initPredictionChart();
    initTimeRangeButtons();
    initPolicyToggle();
});

// =====================================================
// Crop Options Handler
// =====================================================
function initCropOptions() {
    const cropOptions = document.querySelectorAll('.crop-option');
    
    cropOptions.forEach(option => {
        option.addEventListener('click', function() {
            cropOptions.forEach(o => o.classList.remove('active'));
            this.classList.add('active');
            
            const crop = this.getAttribute('data-crop');
            showNotification(`Loading ${crop} price data...`, 'success');
            
            // Update charts with new crop data
            // In real app, fetch data from API
        });
    });
}

// =====================================================
// Historical Price Chart
// =====================================================
function initHistoricalChart() {
    const ctx = document.getElementById('historicalChart');
    
    if (ctx) {
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'],
                datasets: [{
                    label: 'Market Price',
                    data: [3850, 3920, 4050, 4100, 4180, 4250, 4280, 4320],
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    pointBackgroundColor: '#3b82f6',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: '#111827',
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: {
                            label: function(context) {
                                return '₹' + context.parsed.y.toLocaleString('en-IN') + '/quintal';
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        grid: {
                            color: '#e5e7eb'
                        },
                        ticks: {
                            callback: function(value) {
                                return '₹' + value.toLocaleString('en-IN');
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }
}

// =====================================================
// LSTM Prediction Chart
// =====================================================
function initPredictionChart() {
    const ctx = document.getElementById('predictionChart');
    
    if (ctx) {
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7', 'Week 8'],
                datasets: [
                    {
                        label: 'Historical Data',
                        data: [4150, 4200, 4250, 4280, 4320, null, null, null],
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        borderWidth: 3,
                        fill: false,
                        tension: 0.4,
                        pointRadius: 5
                    },
                    {
                        label: 'AI Prediction',
                        data: [null, null, null, null, 4320, 4450, 4580, 4720, 4850],
                        borderColor: '#22c55e',
                        backgroundColor: 'rgba(34, 197, 94, 0.1)',
                        borderWidth: 3,
                        borderDash: [5, 5],
                        fill: false,
                        tension: 0.4,
                        pointRadius: 5
                    },
                    {
                        label: 'Confidence Interval',
                        data: [null, null, null, null, 4320, 4550, 4700, 4850, 4950],
                        borderColor: 'transparent',
                        backgroundColor: 'rgba(34, 197, 94, 0.1)',
                        fill: '+1',
                        tension: 0.4,
                        pointRadius: 0
                    },
                    {
                        label: 'Confidence Interval Lower',
                        data: [null, null, null, null, 4320, 4350, 4460, 4590, 4750],
                        borderColor: 'transparent',
                        backgroundColor: 'rgba(34, 197, 94, 0.1)',
                        fill: false,
                        tension: 0.4,
                        pointRadius: 0
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: '#111827',
                        padding: 12,
                        cornerRadius: 8,
                        callbacks: {
                            label: function(context) {
                                if (context.parsed.y === null) return '';
                                return context.dataset.label + ': ₹' + context.parsed.y.toLocaleString('en-IN');
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        grid: {
                            color: '#e5e7eb'
                        },
                        ticks: {
                            callback: function(value) {
                                return '₹' + value.toLocaleString('en-IN');
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }
}

// =====================================================
// Time Range Buttons
// =====================================================
function initTimeRangeButtons() {
    const timeRangeBtns = document.querySelectorAll('.time-range-btn');
    
    timeRangeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            timeRangeBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const range = this.getAttribute('data-range');
            showNotification(`Loading ${range} price data...`, 'success');
        });
    });
}

// =====================================================
// Policy Toggle
// =====================================================
function initPolicyToggle() {
    const policyToggle = document.getElementById('policyToggle');
    
    if (policyToggle) {
        policyToggle.addEventListener('change', function() {
            if (this.checked) {
                showNotification('Policy impact simulation enabled', 'success');
            } else {
                showNotification('Policy impact simulation disabled', 'success');
            }
        });
    }
}