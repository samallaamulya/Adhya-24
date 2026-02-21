// =====================================================
// Compost System JavaScript
// =====================================================

document.addEventListener('DOMContentLoaded', function() {
    initCompostForm();
    initMonitoringChart();
    initChartTabs();
});

// =====================================================
// Compost Form Handler
// =====================================================
function initCompostForm() {
    const compostForm = document.getElementById('compostForm');
    
    if (compostForm) {
        compostForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const soilType = document.getElementById('soilType').value;
            const cropType = document.getElementById('cropType').value;
            
            if (!soilType || !cropType) {
                showNotification('Please select both soil and crop type', 'error');
                return;
            }
            
            // Simulate recommendation generation
            showNotification('Generating optimal compost recommendation...', 'success');
            
            setTimeout(function() {
                document.getElementById('compostRecommendation').scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }, 500);
        });
    }
}

// =====================================================
// Monitoring Chart
// =====================================================
let monitoringChart;

function initMonitoringChart() {
    const ctx = document.getElementById('monitoringChart');
    
    if (ctx) {
        monitoringChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: ['Day 1', 'Day 3', 'Day 5', 'Day 7', 'Day 9', 'Day 11', 'Day 13', 'Day 15'],
                datasets: [{
                    label: 'pH Level',
                    data: [5.5, 5.8, 6.2, 6.5, 6.7, 6.8, 6.8, 6.9],
                    borderColor: '#22c55e',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.4,
                    yAxisID: 'y'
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
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: '#111827',
                        padding: 12,
                        cornerRadius: 8
                    }
                },
                scales: {
                    y: {
                        type: 'linear',
                        position: 'left',
                        beginAtZero: false,
                        min: 4,
                        max: 9,
                        grid: {
                            color: '#e5e7eb'
                        },
                        ticks: {
                            font: {
                                size: 12
                            }
                        }
                    },
                    x: {
                        grid: {
                            display: false
                        },
                        ticks: {
                            font: {
                                size: 12
                            }
                        }
                    }
                }
            }
        });
    }
}

// =====================================================
// Chart Tabs Handler
// =====================================================
function initChartTabs() {
    const chartTabs = document.querySelectorAll('.chart-tab');
    
    chartTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Remove active class from all tabs
            chartTabs.forEach(t => t.classList.remove('active'));
            
            // Add active class to clicked tab
            this.classList.add('active');
            
            const chartType = this.getAttribute('data-chart');
            
            // Update chart data based on selected tab
            if (chartType === 'ph') {
                updateChart({
                    label: 'pH Level',
                    data: [5.5, 5.8, 6.2, 6.5, 6.7, 6.8, 6.8, 6.9],
                    borderColor: '#22c55e',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    min: 4,
                    max: 9
                });
            } else if (chartType === 'temp') {
                updateChart({
                    label: 'Temperature (°C)',
                    data: [45, 50, 55, 58, 57, 55, 54, 52],
                    borderColor: '#f97316',
                    backgroundColor: 'rgba(249, 115, 22, 0.1)',
                    min: 30,
                    max: 70
                });
            }
        });
    });
}

function updateChart(config) {
    if (monitoringChart) {
        monitoringChart.data.datasets[0].label = config.label;
        monitoringChart.data.datasets[0].data = config.data;
        monitoringChart.data.datasets[0].borderColor = config.borderColor;
        monitoringChart.data.datasets[0].backgroundColor = config.backgroundColor;
        monitoringChart.options.scales.y.min = config.min;
        monitoringChart.options.scales.y.max = config.max;
        monitoringChart.update();
    }
}