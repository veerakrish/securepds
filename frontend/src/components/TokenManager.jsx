import React, { useState } from 'react';
import { 
    Card, CardContent, Typography, Button, TextField, 
    Table, TableBody, TableCell, TableContainer, TableHead, 
    TableRow, Paper, Dialog, DialogTitle, DialogContent, 
    DialogActions, Box, Alert, Snackbar 
} from '@mui/material';
import axios from 'axios';
import { API_BASE_URL } from '../config';

const TokenManager = () => {
    const [tokens, setTokens] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [newToken, setNewToken] = useState({
        beneficiaryId: '',
        rice: 10,
        wheat: 5,
        sugar: 2
    });
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

    const loadTokens = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/tokens`);
            if (response.data.success) {
                setTokens(response.data.data);
            }
        } catch (error) {
            showSnackbar('Error loading tokens', 'error');
        }
    };

    React.useEffect(() => {
        loadTokens();
    }, []);

    const handleIssueTokens = async () => {
        try {
            const tokenId = `TOKEN${Date.now()}`;
            const token = {
                tokenId,
                beneficiaryId: newToken.beneficiaryId,
                monthYear: '122024',
                rice: newToken.rice,
                wheat: newToken.wheat,
                sugar: newToken.sugar,
                status: 'ISSUED'
            };

            const response = await axios.post(`${API_BASE_URL}/tokens/issue`, {
                tokens: [token]
            });

            if (response.data.success) {
                showSnackbar('Token issued successfully!', 'success');
                setOpenDialog(false);
                loadTokens();
                setNewToken({ beneficiaryId: '', rice: 10, wheat: 5, sugar: 2 });
            }
        } catch (error) {
            showSnackbar('Error issuing token', 'error');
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
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">
                    🎫 Token Management
                </Typography>
                <Button 
                    variant="contained" 
                    color="primary"
                    onClick={() => setOpenDialog(true)}
                >
                    Issue New Token
                </Button>
            </Box>

            <Card>
                <CardContent>
                    <Typography variant="h6" gutterBottom>
                        All Tokens on Blockchain
                    </Typography>
                    <TableContainer component={Paper}>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Token ID</TableCell>
                                    <TableCell>Beneficiary ID</TableCell>
                                    <TableCell>Rice (kg)</TableCell>
                                    <TableCell>Wheat (kg)</TableCell>
                                    <TableCell>Sugar (kg)</TableCell>
                                    <TableCell>Status</TableCell>
                                    <TableCell>Claimed By</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {tokens.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={7} align="center">
                                            No tokens found. Issue a new token to get started.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    tokens.map((token) => {
                                        // Handle different field name formats (TokenID vs tokenId, etc.)
                                        const tokenId = token.TokenID || token.tokenId || 'N/A';
                                        const beneficiaryId = token.BeneficiaryID || token.beneficiaryId || '';
                                        const rice = token.Rice || token.rice || 0;
                                        const wheat = token.Wheat || token.wheat || 0;
                                        const sugar = token.Sugar || token.sugar || 0;
                                        const status = token.Status || token.status || 'UNKNOWN';
                                        const claimedBy = token.ClaimedBy || token.claimedBy || '';
                                        
                                        return (
                                            <TableRow key={tokenId}>
                                                <TableCell>{tokenId}</TableCell>
                                                <TableCell>
                                                    {beneficiaryId ? `${beneficiaryId.substring(0, 10)}...` : 'N/A'}
                                                </TableCell>
                                                <TableCell>{rice}</TableCell>
                                                <TableCell>{wheat}</TableCell>
                                                <TableCell>{sugar}</TableCell>
                                                <TableCell>
                                                    <span style={{
                                                        padding: '2px 8px',
                                                        borderRadius: '4px',
                                                        backgroundColor: status === 'CLAIMED' ? '#d4edda' : 
                                                                       status === 'ISSUED' ? '#fff3cd' : '#f8d7da',
                                                        color: status === 'CLAIMED' ? '#155724' : 
                                                              status === 'ISSUED' ? '#856404' : '#721c24'
                                                    }}>
                                                        {status}
                                                    </span>
                                                </TableCell>
                                                <TableCell>{claimedBy || 'Not claimed'}</TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>

            {/* Issue Token Dialog */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)}>
                <DialogTitle>Issue New Ration Token</DialogTitle>
                <DialogContent>
                    <Box display="flex" flexDirection="column" gap={2} mt={2}>
                        <TextField
                            label="Beneficiary ID (Hashed Aadhaar)"
                            value={newToken.beneficiaryId}
                            onChange={(e) => setNewToken({...newToken, beneficiaryId: e.target.value})}
                            fullWidth
                        />
                        <TextField
                            label="Rice (kg)"
                            type="number"
                            value={newToken.rice}
                            onChange={(e) => setNewToken({...newToken, rice: parseFloat(e.target.value)})}
                            fullWidth
                        />
                        <TextField
                            label="Wheat (kg)"
                            type="number"
                            value={newToken.wheat}
                            onChange={(e) => setNewToken({...newToken, wheat: parseFloat(e.target.value)})}
                            fullWidth
                        />
                        <TextField
                            label="Sugar (kg)"
                            type="number"
                            value={newToken.sugar}
                            onChange={(e) => setNewToken({...newToken, sugar: parseFloat(e.target.value)})}
                            fullWidth
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
                    <Button onClick={handleIssueTokens} variant="contained" color="primary">
                        Issue Token
                    </Button>
                </DialogActions>
            </Dialog>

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

export default TokenManager;

