import React, { useState, useEffect } from 'react';
import { Grid, Card, CardContent, Typography, LinearProgress, Box } from '@mui/material';
import { 
    People as PeopleIcon, 
    ShoppingCart as CartIcon,
    CheckCircle as CheckIcon,
    Pending as PendingIcon 
} from '@mui/icons-material';
import StatsChart from './StatsChart';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const Dashboard = () => {
    const [stats, setStats] = useState({
        total: 0,
        issued: 0,
        claimed: 0,
        surrendered: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
        const interval = setInterval(fetchDashboardData, 5000);
        return () => clearInterval(interval);
    }, []);

    const fetchDashboardData = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/dashboard`);
            if (response.data.success) {
                setStats(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    const StatCard = ({ title, value, icon: Icon, color }) => (
        <Card>
            <CardContent>
                <Box display="flex" alignItems="center" gap={2}>
                    <Icon style={{ fontSize: 40, color }} />
                    <Box>
                        <Typography color="textSecondary" gutterBottom>
                            {title}
                        </Typography>
                        <Typography variant="h4">
                            {loading ? '...' : value}
                        </Typography>
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );

    return (
        <div>
            <Typography variant="h4" gutterBottom>
                📊 Ration Distribution Dashboard
            </Typography>
            
            <Grid container spacing={3} style={{ marginBottom: 20 }}>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard 
                        title="Total Tokens" 
                        value={stats.total} 
                        icon={PeopleIcon} 
                        color="#1976d2" 
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard 
                        title="Issued" 
                        value={stats.issued} 
                        icon={PendingIcon} 
                        color="#ff9800" 
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard 
                        title="Claimed" 
                        value={stats.claimed} 
                        icon={CheckIcon} 
                        color="#4caf50" 
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard 
                        title="Surrendered" 
                        value={stats.surrendered} 
                        icon={CartIcon} 
                        color="#9c27b0" 
                    />
                </Grid>
            </Grid>

            <Card style={{ marginTop: 20 }}>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        Distribution Progress
                    </Typography>
                    <Box display="flex" alignItems="center" gap={2}>
                        <Box flex={1}>
                            <LinearProgress 
                                variant="determinate" 
                                value={stats.total ? (stats.claimed / stats.total) * 100 : 0}
                                style={{ height: 10, borderRadius: 5 }}
                            />
                        </Box>
                        <Typography>
                            {stats.total ? Math.round((stats.claimed / stats.total) * 100) : 0}% Claimed
                        </Typography>
                    </Box>
                </CardContent>
            </Card>

            <Box mt={3}>
                <StatsChart stats={stats} />
            </Box>

            {stats.recentTransactions && stats.recentTransactions.length > 0 && (
                <Card style={{ marginTop: 20 }}>
                    <CardContent>
                        <Typography variant="h6" gutterBottom>
                            Recent Transactions
                        </Typography>
                        {stats.recentTransactions.map((tx, index) => (
                            <Box key={index} display="flex" justifyContent="space-between" p={1} borderBottom="1px solid #eee">
                                <Typography>Token {tx.TokenID}</Typography>
                                <Typography color={tx.Status === 'CLAIMED' ? 'green' : 'orange'}>
                                    {tx.Status}
                                </Typography>
                            </Box>
                        ))}
                    </CardContent>
                </Card>
            )}
        </div>
    );
};

export default Dashboard;

