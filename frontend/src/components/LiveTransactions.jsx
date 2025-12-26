import React, { useState, useEffect } from 'react';
import { Card, CardContent, Typography, Box, Chip, List, ListItem, ListItemText } from '@mui/material';
import { FiberManualRecord as DotIcon } from '@mui/icons-material';
import moment from 'moment';
import { WS_URL } from '../config';

const LiveTransactions = () => {
    const [transactions, setTransactions] = useState([]);
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        const ws = new WebSocket(WS_URL);

        ws.onopen = () => {
            setConnected(true);
            console.log('WebSocket connected');
        };

        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            
            if (data.type === 'connected') {
                return;
            }

            const transaction = {
                id: Date.now(),
                type: data.type,
                timestamp: data.timestamp || new Date().toISOString(),
                ...data
            };

            setTransactions(prev => [transaction, ...prev].slice(0, 20)); // Keep last 20
        };

        ws.onerror = (error) => {
            console.error('WebSocket error:', error);
            setConnected(false);
        };

        ws.onclose = () => {
            setConnected(false);
            console.log('WebSocket disconnected');
        };

        return () => {
            ws.close();
        };
    }, []);

    const getTransactionColor = (type) => {
        switch (type) {
            case 'token_claimed':
                return '#4caf50';
            case 'tokens_issued':
                return '#ff9800';
            default:
                return '#1976d2';
        }
    };

    const getTransactionIcon = (type) => {
        switch (type) {
            case 'token_claimed':
                return '✅';
            case 'tokens_issued':
                return '📝';
            default:
                return '📢';
        }
    };

    return (
        <Card>
            <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="h6">
                        🔴 Live Transactions
                    </Typography>
                    <Chip 
                        label={connected ? 'Connected' : 'Disconnected'}
                        color={connected ? 'success' : 'error'}
                        size="small"
                        icon={<DotIcon />}
                    />
                </Box>

                {transactions.length === 0 ? (
                    <Typography variant="body2" color="textSecondary" align="center" py={3}>
                        Waiting for transactions...
                    </Typography>
                ) : (
                    <List dense>
                        {transactions.map((tx) => (
                            <ListItem key={tx.id} divider>
                                <ListItemText
                                    primary={
                                        <Box display="flex" alignItems="center" gap={1}>
                                            <span>{getTransactionIcon(tx.type)}</span>
                                            <Typography variant="body2" fontWeight="bold">
                                                {tx.type === 'token_claimed' 
                                                    ? `Token ${tx.tokenId} Claimed`
                                                    : `${tx.count || 0} Tokens Issued`
                                                }
                                            </Typography>
                                        </Box>
                                    }
                                    secondary={
                                        <Box>
                                            {tx.dealerId && (
                                                <Typography variant="caption" display="block">
                                                    Dealer: {tx.dealerId}
                                                </Typography>
                                            )}
                                            {tx.location && (
                                                <Typography variant="caption" display="block">
                                                    Location: {tx.location}
                                                </Typography>
                                            )}
                                            <Typography variant="caption" color="textSecondary">
                                                {moment(tx.timestamp).format('HH:mm:ss')}
                                            </Typography>
                                        </Box>
                                    }
                                />
                            </ListItem>
                        ))}
                    </List>
                )}
            </CardContent>
        </Card>
    );
};

export default LiveTransactions;

