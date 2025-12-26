import React from 'react';
import { Card, CardContent, Typography } from '@mui/material';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

const StatsChart = ({ stats }) => {
    const barData = {
        labels: ['Total', 'Issued', 'Claimed', 'Surrendered'],
        datasets: [
            {
                label: 'Token Status',
                data: [stats.total, stats.issued, stats.claimed, stats.surrendered],
                backgroundColor: [
                    'rgba(25, 118, 210, 0.8)',
                    'rgba(255, 152, 0, 0.8)',
                    'rgba(76, 175, 80, 0.8)',
                    'rgba(156, 39, 176, 0.8)',
                ],
            },
        ],
    };

    const doughnutData = {
        labels: ['Issued', 'Claimed', 'Surrendered'],
        datasets: [
            {
                data: [stats.issued, stats.claimed, stats.surrendered],
                backgroundColor: [
                    'rgba(255, 152, 0, 0.8)',
                    'rgba(76, 175, 80, 0.8)',
                    'rgba(156, 39, 176, 0.8)',
                ],
            },
        ],
    };

    return (
        <Card>
            <CardContent>
                <Typography variant="h6" gutterBottom>
                    Distribution Statistics
                </Typography>
                <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: 300 }}>
                        <Typography variant="subtitle2" align="center" gutterBottom>
                            Status Overview (Bar Chart)
                        </Typography>
                        <Bar data={barData} options={{ responsive: true }} />
                    </div>
                    <div style={{ flex: 1, minWidth: 300 }}>
                        <Typography variant="subtitle2" align="center" gutterBottom>
                            Distribution (Doughnut Chart)
                        </Typography>
                        <Doughnut data={doughnutData} options={{ responsive: true }} />
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};

export default StatsChart;

