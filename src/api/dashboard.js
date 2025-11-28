import client from './client';

export const dashboard = {
  /**
   * Get financial summary
   * @returns {Promise<Object>} Summary data with totalBalance, totalExpense, totalSavings
   */
  getSummary: async () => {
    const response = await client.get('/financial/summary');
    return response;
  },

  /**
   * Get working capital data
   * @returns {Promise<Object|Array>} Working capital data with income and expenses
   */
  getWorkingCapital: async () => {
    const response = await client.get('/financial/working-capital');
    return response;
  },

  /**
   * Get wallet cards
   * @returns {Promise<Object>} Wallet data with cards array
   */
  getWallet: async () => {
    const response = await client.get('/financial/wallet');
    return response;
  },

  /**
   * Get recent transactions
   * @returns {Promise<Array>} Array of recent transactions
   */
  getRecentTransactions: async () => {
    const response = await client.get('/financial/transactions/recent');
    return response;
  },

  /**
   * Get scheduled transfers
   * @returns {Promise<Array>} Array of scheduled transfers
   */
  getScheduledTransfers: async () => {
    const response = await client.get('/financial/transfers/scheduled');
    return response;
  },
};
