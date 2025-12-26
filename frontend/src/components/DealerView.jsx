import React, { useState, useEffect } from 'react';
import { 
    Card, CardContent, Typography, Button, TextField, 
    Box, Alert, Paper, Grid, Chip, Snackbar
} from '@mui/material';
import QrCodeScannerIcon from '@mui/icons-material/QrCodeScanner';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const DealerView = () => {
    const [tokenId, setTokenId] = useState('');
    const [dealerId, setDealerId] = useState('DEALER001');
    const [location, setLocation] = useState('');
    const [loading, setLoading] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
    const [availableTokens, setAvailableTokens] = useState([]);

    const handleClaimToken = async () => {
        if (!tokenId || !location) {
            showSnackbar('Please fill all fields', 'error');
            return;
        }

        setLoading(true);
        try {
            const response = await axios.post(`${API_BASE_URL}/tokens/claim`, {
                tokenId,
                dealerId,
                location
            });

            if (response.data.success) {
                showSnackbar(`Token claimed successfully! TX: ${response.data.transactionId}`, 'success');
                setTokenId('');
                setLocation('');
                // Reload available tokens
                loadAvailableTokens();
            }
        } catch (error) {
            showSnackbar(error.response?.data?.error || 'Error claiming token', 'error');
        } finally {
            setLoading(false);
        }
    };

    const showSnackbar = (message, severity) => {
        setSnackbar({ open: true, message, severity });
    };

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };

    // Load available tokens (only ISSUED status)
    const loadAvailableTokens = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/tokens`);
            if (response.data.success) {
                const allTokens = response.data.data || [];
                // Filter only ISSUED tokens
                const issuedTokens = allTokens.filter(token => {
                    const status = token.Status || token.status || '';
                    return status === 'ISSUED';
                });
                setAvailableTokens(issuedTokens);
            }
        } catch (error) {
            console.error('Error loading tokens:', error);
        }
    };

    React.useEffect(() => {
        loadAvailableTokens();
    }, []);

    return (
        <div>
            <Typography variant="h4" gutterBottom>
                🏪 Dealer Portal - Claim Ration Tokens
            </Typography>

            <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Scan & Claim Token
                            </Typography>
                            
                            <Box display="flex" flexDirection="column" gap={2} mt={2}>
                                <TextField
                                    label="Dealer ID"
                                    value={dealerId}
                                    onChange={(e) => setDealerId(e.target.value)}
                                    fullWidth
                                    placeholder="DEALER001"
                                />
                                
                                <TextField
                                    label="Token ID"
                                    value={tokenId}
                                    onChange={(e) => setTokenId(e.target.value)}
                                    fullWidth
                                    placeholder="Enter Token ID (e.g., TOKEN1234567890)"
                                    InputProps={{
                                        startAdornment: <QrCodeScannerIcon style={{ marginRight: 8 }} />
                                    }}
                                    helperText={availableTokens.length > 0 ? `Available: ${availableTokens.length} token(s) ready to claim` : 'No tokens available. Issue tokens first.'}
                                />
                                
                                {availableTokens.length > 0 && (
                                    <Box>
                                        <Typography variant="caption" color="textSecondary" gutterBottom>
                                            Available Token IDs (click to select):
                                        </Typography>
                                        <Box display="flex" flexWrap="wrap" gap={1} mt={1}>
                                            {availableTokens.slice(0, 5).map((token) => {
                                                const id = token.TokenID || token.tokenId || '';
                                                return (
                                                    <Chip
                                                        key={id}
                                                        label={id}
                                                        size="small"
                                                        onClick={() => setTokenId(id)}
                                                        color={tokenId === id ? 'primary' : 'default'}
                                                        style={{ cursor: 'pointer' }}
                                                    />
                                                );
                                            })}
                                            {availableTokens.length > 5 && (
                                                <Typography variant="caption" color="textSecondary">
                                                    +{availableTokens.length - 5} more
                                                </Typography>
                                            )}
                                        </Box>
                                    </Box>
                                )}
                                
                                <TextField
                                    label="Claim Location"
                                    value={location}
                                    onChange={(e) => setLocation(e.target.value)}
                                    fullWidth
                                    placeholder="Shop Address, City"
                                />
                                
                                <Button
                                    variant="contained"
                                    color="primary"
                                    onClick={handleClaimToken}
                                    disabled={loading}
                                    fullWidth
                                    size="large"
                                >
                                    {loading ? 'Processing...' : 'Claim Token'}
                                </Button>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Instructions
                            </Typography>
                            <Box component="ul" sx={{ pl: 2 }}>
                                <li>Scan the QR code from beneficiary's mobile app</li>
                                <li>Verify beneficiary identity using Aadhaar</li>
                                <li>Enter claim location (shop address)</li>
                                <li>Click "Claim Token" to record transaction on blockchain</li>
                                <li>Distribute ration items as per token quantities</li>
                            </Box>
                            
                            <Box mt={3}>
                                <Typography variant="subtitle2" color="textSecondary">
                                    Current Dealer: <Chip label={dealerId} size="small" />
                                </Typography>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            <Snackbar 
                open={snackbar.open} 
                autoHideDuration={5000} 
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            >
                <Alert onClose={handleCloseSnackbar} severity={snackbar.severity}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </div>
    );
};

export default DealerView;

