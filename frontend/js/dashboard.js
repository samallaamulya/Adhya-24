// =====================================================
// Dashboard JavaScript - Chart Initialization
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    // Initialize price chart
    initPriceChart();
    
    // Handle crop selector change
    initCropSelector();
});

// =====================================================
// Price Chart
// =====================================================
function initPriceChart() {
    const ctx = document.getElementById('priceChart');
    
    if (ctx) {
        const priceChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
                datasets: [{
                    label: 'Market Price (₹/quintal)',
                    data: [4100, 4150, 4200, 4050, 4180, 4250, 4300, 4280, 4350, 4320, 4400, 4450],
                    borderColor: '#22c55e',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: '#22c55e',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        labels: {
                            font: {
                                size: 13,
                                weight: '600'
                            },
                            padding: 15
                        }
                    },
                    tooltip: {
                        backgroundColor: '#111827',
                        titleColor: '#fff',
                        bodyColor: '#fff',
                        padding: 12,
                        cornerRadius: 8,
                        displayColors: false,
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
                            color: '#e5e7eb',
                            drawBorder: false
                        },
                        ticks: {
                            font: {
                                size: 12
                            },
                            callback: function(value) {
                                return '₹' + value.toLocaleString('en-IN');
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false,
                            drawBorder: false
                        },
                        ticks: {
                            font: {
                                size: 12
                            }
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                }
            }
        });
    }
}

// =====================================================
// Crop Selector Handler
// =====================================================
function initCropSelector() {
    const cropSelector = document.getElementById('cropSelector');
    
    if (cropSelector) {
        cropSelector.addEventListener('change', function() {
            const selectedCrop = this.value;
            // In a real application, this would fetch new data
            console.log('Selected crop:', selectedCrop);
            showNotification(`Displaying data for ${selectedCrop}`, 'success');
        });
    }
}