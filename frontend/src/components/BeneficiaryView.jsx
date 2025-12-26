import React, { useState } from 'react';
import { 
    Card, CardContent, Typography, Button, TextField, 
    Box, Grid, Chip, Table, TableBody, TableCell, 
    TableContainer, TableHead, TableRow, Paper, Snackbar, Alert
} from '@mui/material';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const BeneficiaryView = () => {
    const [beneficiaryId, setBeneficiaryId] = useState('');
    const [tokens, setTokens] = useState([]);
    const [loading, setLoading] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const handleViewTokens = async () => {
        if (!beneficiaryId) {
            showSnackbar('Please enter Beneficiary ID', 'error');
            return;
        }

        setLoading(true);
        try {
            const response = await axios.get(`${API_BASE_URL}/tokens/${beneficiaryId}`);
            if (response.data.success) {
                const tokenData = response.data.data || [];
                setTokens(tokenData);
                if (tokenData.length === 0) {
                    showSnackbar('No tokens found for this beneficiary', 'info');
                } else {
                    showSnackbar(`Found ${tokenData.length} token(s)`, 'success');
                }
            } else {
                showSnackbar(response.data.error || 'Failed to fetch tokens', 'error');
            }
        } catch (error) {
            console.error('Error fetching tokens:', error);
            const errorMessage = error.response?.data?.error || error.message || 'Error fetching tokens';
            showSnackbar(errorMessage, 'error');
            setTokens([]); // Clear tokens on error
        } finally {
            setLoading(false);
        }
    };

    const handleSurrenderToken = async (tokenId) => {
        try {
            const response = await axios.post(`${API_BASE_URL}/tokens/surrender`, {
                tokenId
            });

            if (response.data.success) {
                showSnackbar('Token surrendered successfully', 'success');
                handleViewTokens(); // Refresh list
            }
        } catch (error) {
            showSnackbar(error.response?.data?.error || 'Error surrendering token', 'error');
        }
    };

    const showSnackbar = (message, severity) => {
        setSnackbar({ open: true, message, severity });
    };

    const handleCloseSnackbar = () => {
        setSnackbar({ ...snackbar, open: false });
    };

    return (
        <div>
            <Typography variant="h4" gutterBottom>
                👤 Beneficiary Portal - View My Tokens
            </Typography>

            <Card style={{ marginBottom: 20 }}>
                <CardContent>
                    <Box display="flex" gap={2} alignItems="center">
                        <TextField
                            label="Beneficiary ID (Hashed Aadhaar)"
                            value={beneficiaryId}
                            onChange={(e) => setBeneficiaryId(e.target.value)}
                            placeholder="hash_aadhaar_1"
                            style={{ flex: 1 }}
                        />
                        <Button
                            variant="contained"
                            color="primary"
                            onClick={handleViewTokens}
                            disabled={loading}
                        >
                            {loading ? 'Loading...' : 'View My Tokens'}
                        </Button>
                    </Box>
                </CardContent>
            </Card>

            {tokens.length > 0 && (
                <Card>
                    <CardContent>
                        <Typography variant="h6" gutterBottom>
                            My Ration Tokens
                        </Typography>
                        <TableContainer component={Paper}>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Token ID</TableCell>
                                        <TableCell>Month/Year</TableCell>
                                        <TableCell>Rice (kg)</TableCell>
                                        <TableCell>Wheat (kg)</TableCell>
                                        <TableCell>Sugar (kg)</TableCell>
                                        <TableCell>Status</TableCell>
                                        <TableCell>Actions</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {tokens.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={7} align="center">
                                                No tokens found. Enter a Beneficiary ID and click "View My Tokens".
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        tokens.map((token) => {
                                            // Handle different field name formats
                                            const tokenId = token.TokenID || token.tokenId || 'N/A';
                                            const monthYear = token.MonthYear || token.monthYear || 'N/A';
                                            const rice = token.Rice || token.rice || 0;
                                            const wheat = token.Wheat || token.wheat || 0;
                                            const sugar = token.Sugar || token.sugar || 0;
                                            const status = token.Status || token.status || 'UNKNOWN';
                                            const claimedAt = token.ClaimedAt || token.claimedAt || '';
                                            
                                            return (
                                                <TableRow key={tokenId}>
                                                    <TableCell>{tokenId}</TableCell>
                                                    <TableCell>{monthYear}</TableCell>
                                                    <TableCell>{rice}</TableCell>
                                                    <TableCell>{wheat}</TableCell>
                                                    <TableCell>{sugar}</TableCell>
                                                    <TableCell>
                                                        <Chip 
                                                            label={status}
                                                            color={
                                                                status === 'CLAIMED' ? 'success' :
                                                                status === 'ISSUED' ? 'warning' :
                                                                'default'
                                                            }
                                                            size="small"
                                                        />
                                                    </TableCell>
                                                    <TableCell>
                                                        {status === 'ISSUED' && (
                                                            <Button
                                                                size="small"
                                                                variant="outlined"
                                                                color="secondary"
                                                                onClick={() => handleSurrenderToken(tokenId)}
                                                            >
                                                                Surrender
                                                            </Button>
                                                        )}
                                                        {status === 'CLAIMED' && claimedAt && (
                                                            <Typography variant="caption" color="textSecondary">
                                                                Claimed at: {claimedAt}
                                                            </Typography>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            );
                                        })
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </CardContent>
                </Card>
            )}

            <Snackbar 
                open={snackbar.open} 
                autoHideDuration={3000} 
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

export default BeneficiaryView;

