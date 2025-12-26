import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Button, Container, Box, CssBaseline } from '@mui/material';
import Dashboard from './components/Dashboard';
import TokenManager from './components/TokenManager';
import DealerView from './components/DealerView';
import BeneficiaryView from './components/BeneficiaryView';
import LiveTransactions from './components/LiveTransactions';
import { API_BASE_URL } from './config';
import './App.css';

function App() {
    const [connectionStatus, setConnectionStatus] = useState('Connecting...');

    useEffect(() => {
        // Check backend connection - first health check, then dashboard
        const baseUrl = API_BASE_URL.replace('/api', '');
        fetch(`${baseUrl}/api/health`)
            .then(res => {
                if (!res.ok) throw new Error('Health check failed');
                return res.json();
            })
            .then(() => {
                // Backend is running, now check Fabric connection
                return fetch(`${API_BASE_URL}/dashboard`);
            })
            .then(res => {
                if (!res.ok) throw new Error('Dashboard check failed');
                return res.json();
            })
            .then(data => {
                if (data.success) {
                    setConnectionStatus('Connected to Blockchain');
                } else {
                    setConnectionStatus('Backend Running (Fabric Not Connected)');
                }
            })
            .catch((error) => {
                console.error('Connection error:', error);
                setConnectionStatus('Connection Failed');
            });
    }, []);

    return (
        <Router>
            <CssBaseline />
            <div className="App">
                <AppBar position="static">
                    <Toolbar>
                        <Typography variant="h6" style={{ flexGrow: 1 }}>
                            🛒 RationChain - AP PDS Dashboard
                        </Typography>
                        <Typography variant="caption" style={{ marginRight: 20 }}>
                            Status: {connectionStatus}
                        </Typography>
                        <Button color="inherit" component={Link} to="/">Dashboard</Button>
                        <Button color="inherit" component={Link} to="/tokens">Tokens</Button>
                        <Button color="inherit" component={Link} to="/dealer">Dealer</Button>
                        <Button color="inherit" component={Link} to="/beneficiary">Beneficiary</Button>
                    </Toolbar>
                </AppBar>

                <Container maxWidth="xl" style={{ marginTop: 20 }}>
                    <Box display="flex" gap={2}>
                        <Box flex={3}>
                            <Routes>
                                <Route path="/" element={<Dashboard />} />
                                <Route path="/tokens" element={<TokenManager />} />
                                <Route path="/dealer" element={<DealerView />} />
                                <Route path="/beneficiary" element={<BeneficiaryView />} />
                            </Routes>
                        </Box>
                        <Box flex={1}>
                            <LiveTransactions />
                        </Box>
                    </Box>
                </Container>
            </div>
        </Router>
    );
}

export default App;

