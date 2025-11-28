import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { dashboard } from '../api/dashboard';
import { formatMoney } from '../utils/formatMoney';
import { formatDate, formatDateTime } from '../utils/formatDate';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import { SkeletonCard } from '../components/Skeleton';
import WorkingCapitalChart from '../components/WorkingCapitalChart';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [workingCapital, setWorkingCapital] = useState(null);
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [scheduledTransfers, setScheduledTransfers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    loadDashboardData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [summaryData, workingCapitalData, walletData, transactionsData, scheduledData] = await Promise.all([
        dashboard.getSummary().catch(() => null),
        dashboard.getWorkingCapital().catch(() => null),
        dashboard.getWallet().catch(() => null),
        dashboard.getRecentTransactions().catch(() => []),
        dashboard.getScheduledTransfers().catch(() => []),
      ]);

      // Handle API response format: {success: true, data: {...}}
      if (summaryData && summaryData.success && summaryData.data) {
        setSummary(summaryData.data);
      } else if (summaryData && summaryData.data) {
        setSummary(summaryData.data);
      } else if (summaryData) {
        setSummary(summaryData);
      }

      if (workingCapitalData && workingCapitalData.success && workingCapitalData.data) {
        setWorkingCapital(workingCapitalData.data);
      } else if (workingCapitalData && workingCapitalData.data) {
        setWorkingCapital(workingCapitalData.data);
      } else if (workingCapitalData) {
        setWorkingCapital(workingCapitalData);
      }

      if (walletData && walletData.success && walletData.data) {
        setWallet(walletData.data);
      } else if (walletData && walletData.data) {
        setWallet(walletData.data);
      } else if (walletData) {
        setWallet(walletData);
      }

      if (transactionsData) {
        let transactionsArray = [];
        if (Array.isArray(transactionsData)) {
          transactionsArray = transactionsData;
        } else if (transactionsData.success && transactionsData.data) {
          transactionsArray = transactionsData.data.transactions || transactionsData.data.data || [];
        } else if (transactionsData.data) {
          transactionsArray = Array.isArray(transactionsData.data)
            ? transactionsData.data
            : transactionsData.data.transactions || transactionsData.data.data || [];
        } else if (transactionsData.transactions) {
          transactionsArray = transactionsData.transactions;
        }

        if (Array.isArray(transactionsArray) && transactionsArray.length > 0) {
          setTransactions(transactionsArray);
        }
      }

      if (scheduledData) {
        let scheduledArray = [];
        if (Array.isArray(scheduledData)) {
          scheduledArray = scheduledData;
        } else if (scheduledData.success && scheduledData.data) {
          scheduledArray = scheduledData.data.transfers || scheduledData.data || [];
        } else if (scheduledData.data) {
          scheduledArray = Array.isArray(scheduledData.data) ? scheduledData.data : [];
        }

        if (Array.isArray(scheduledArray) && scheduledArray.length > 0) {
          setScheduledTransfers(scheduledArray);
        }
      }
    } catch (error) {
      // 401 hatası varsa kullanıcıyı login sayfasına yönlendir
      if (error.status === 401 || error.isUnauthorized) {
        console.log('401 hatası, oturum sonlandırıldı');
        toast.error('Oturum süresi doldu. Lütfen tekrar giriş yapın.');
        localStorage.removeItem('token');
        window.location.href = '/sign-in';
        return;
      }

      toast.error('Veriler yüklenirken bir hata oluştu');
      console.error('Dashboard load error:', error);
    } finally {
      setLoading(false);
    }
  };

  const prepareWorkingCapitalData = (data) => {
    if (!data) return [];

    const dataArray = Array.isArray(data) ? data : data.data || data.values || [];
    if (!Array.isArray(dataArray) || dataArray.length === 0) return [];

    return dataArray.map((item) => {
      const date = item.date || item.name || item.label;
      return {
        date: date ? new Date(date).toLocaleDateString('tr-TR', { month: 'short', day: 'numeric' }) : '',
        income: item.income || item.revenue || 0,
        expenses: item.expenses || item.expense || 0,
      };
    });
  };

  if (loading) {
    return (
      <div className="bg-white text-gray-800 h-screen flex overflow-hidden">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 flex flex-col h-full overflow-hidden ">
          <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
          <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-white hide-scrollbar">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          </main>
        </div>
      </div>
    );
  }

  const workingCapitalData = prepareWorkingCapitalData(workingCapital);

  return (
    <div className="bg-white text-gray-800 h-screen flex overflow-hidden selection:bg-lime-300 selection:text-lime-900">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex-1 flex flex-col h-full overflow-hidden ">
        <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 bg-white hide-scrollbar">
          <div className="flex flex-col lg:flex-row gap-6 md:gap-8">
            {/* Center Column (Stats & Charts) */}
            <div className="flex-1 space-y-6 md:space-y-8">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
                {/* Card 1: Balance (Dark) */}
                <div className="bg-gray-800 text-white p-4 md:p-6 rounded-[2rem] flex items-center gap-3 md:gap-4 shadow-lg shadow-gray-200 relative overflow-hidden">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-gray-700/50 flex items-center justify-center flex-shrink-0 text-[#bef264]">
                    <i className="fas fa-wallet text-xl md:text-2xl"></i>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs md:text-sm mb-1">Total balance</p>
                    <h3 className="text-xl md:text-2xl font-bold">
                      {summary && summary.totalBalance
                        ? formatMoney(
                            summary.totalBalance.amount || 0,
                            summary.totalBalance.currency || 'USD'
                          )
                        : formatMoney(0, 'USD')}
                    </h3>
                  </div>
                </div>

                {/* Card 2: Spending (Light) */}
                <div className="bg-gray-50/50 p-4 md:p-6 rounded-[2rem] flex items-center gap-3 md:gap-4 border border-gray-100">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-wallet text-xl md:text-2xl"></i>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs md:text-sm mb-1">Total spending</p>
                    <h3 className="text-xl md:text-2xl font-bold text-gray-800">
                      {summary && summary.totalExpense
                        ? formatMoney(
                            summary.totalExpense.amount || 0,
                            summary.totalExpense.currency || 'USD'
                          )
                        : formatMoney(0, 'USD')}
                    </h3>
                  </div>
                </div>

                {/* Card 3: Saved (Light) */}
                <div className="bg-gray-50/50 p-4 md:p-6 rounded-[2rem] flex items-center gap-3 md:gap-4 border border-gray-100">
                  <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
                    <i className="fas fa-piggy-bank text-xl md:text-2xl"></i>
                  </div>
                  <div>
                    <p className="text-gray-400 text-xs md:text-sm mb-1">Total saved</p>
                    <h3 className="text-xl md:text-2xl font-bold text-gray-800">
                      {summary && summary.totalSavings
                        ? formatMoney(
                            summary.totalSavings.amount || 0,
                            summary.totalSavings.currency || 'USD'
                          )
                        : formatMoney(0, 'USD')}
                    </h3>
                  </div>
                </div>
              </div>

              {/* Chart Section */}
              <section className="border border-gray-100 rounded-[2rem] p-4 md:p-6 lg:p-8 shadow-sm">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 md:mb-6 lg:mb-8 gap-3 md:gap-4">
                  <h2 className="text-lg md:text-xl font-bold">Working Capital</h2>
                  <div className="flex items-center gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-teal-600"></span>
                      <span className="text-gray-500">Income</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#bef264]"></span>
                      <span className="text-gray-500">Expenses</span>
                    </div>
                    <div className="relative ml-2">
                      <button className="flex items-center gap-2 bg-gray-50 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-600">
                        Last 7 days
                        <i className="fas fa-chevron-down text-xs"></i>
                      </button>
                    </div>
                  </div>
                </div>

                {workingCapitalData.length > 0 ? (
                  <WorkingCapitalChart data={workingCapitalData} />
                ) : (
                  <div className="h-100  flex items-center justify-center text-gray-500">
                    <p>Veri yok</p>
                  </div>
                )}
              </section>

              {/* Recent Transactions */}
              <section>
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 md:mb-6 gap-2">
                  <h3 className="text-lg font-bold">Recent Transaction</h3>
                  <button className="text-sm text-teal-600 font-semibold flex items-center gap-1 hover:text-teal-700">
                    View All <i className="fas fa-chevron-right text-sm"></i>
                  </button>
                </div>

                {transactions.length > 0 ? (
                  <div className="w-full overflow-x-auto">
                    <table className="w-full text-left min-w-[500px]">
                      <thead>
                        <tr className="text-gray-400 text-xs uppercase tracking-wider border-b border-gray-100">
                          <th className="pb-3 font-medium">Name/Business</th>
                          <th className="pb-3 font-medium">Type</th>
                          <th className="pb-3 font-medium">Amount</th>
                          <th className="pb-3 font-medium">Date</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm">
                        {transactions.slice(0, 5).map((transaction, index) => (
                          <tr key={transaction.id || index} className="border-b border-gray-50">
                            <td className="py-4">
                              <div className="flex items-center gap-3">
                                {transaction.image ? (
                                  <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center p-2">
                                    <img
                                      src={transaction.image}
                                      alt={transaction.business || transaction.name}
                                      className="w-full h-full object-contain mix-blend-multiply"
                                      onError={(e) => {
                                        e.target.style.display = 'none';
                                      }}
                                    />
                                  </div>
                                ) : (
                                  <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                                    <span className="text-gray-400 text-xs">{(transaction.name || transaction.business || 'U')[0].toUpperCase()}</span>
                                  </div>
                                )}
                                <div>
                                  <p className="font-bold text-gray-800">
                                    {transaction.name || transaction.description || 'İşlem'}
                                  </p>
                                  <p className="text-gray-400 text-xs">{transaction.business || transaction.type || '-'}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-4 text-gray-500">{transaction.type || '-'}</td>
                            <td className="py-4 font-bold text-gray-800">
                              {formatMoney(transaction.amount || 0, transaction.currency || 'USD')}
                            </td>
                            <td className="py-4 text-gray-400">
                              {transaction.date
                                ? formatDate(transaction.date, { month: 'short', day: 'numeric', year: 'numeric' })
                                : '-'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">Henüz işlem bulunmamaktadır.</p>
                )}
              </section>
            </div>

            {/* Right Column (Wallet & Transfers) */}
            <aside className="w-full lg:w-96 space-y-6 md:space-y-8 flex-shrink-0 mt-8 lg:mt-0">
              {/* Wallet Section */}
              <div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg md:text-xl font-bold">Wallet</h3>
                  <button className="text-gray-400">
                    <i className="fas fa-ellipsis-vertical text-lg"></i>
                  </button>
                </div>

                {wallet && wallet.cards && Array.isArray(wallet.cards) && wallet.cards.length > 0 ? (
                  <div className="relative w-full max-w-[400px] h-[450px] mx-auto">
                    {/* CARD 1: Black Card (Background) */}
                    <div className="absolute top-0 left-0 right-0 h-[240px]  bg-black rounded-3xl p-7 text-white shadow-xl z-0 flex flex-col justify-between">
                      {/* Header: Brand & Bank Name */}
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold tracking-tight">Maglo.</span>
                        <span className="text-white/30 text-lg font-light">|</span>
                        <span className="text-white/50 text-sm font-medium">Universal Bank</span>
                      </div>

                      {/* Middle: Chip & Contactless */}
                      <div className="flex justify-between items-center mt-2">
                        {/* Chip Icon */}
                        <div className="w-12 h-10 overflow-hidden rounded opacity-80">
                        <svg width="38" height="30" viewBox="0 0 38 30" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M34.259 29.8716L3.79234 29.9999C1.77368 30.0116 0.105076 28.3547 0.0934075 26.336L6.12548e-05 3.82735C-0.0116073 1.80869 1.64533 0.140085 3.66399 0.128416L34.1306 6.12548e-05C36.1493 -0.0116073 37.8179 1.64533 37.8295 3.66399L37.9229 26.1727C37.9346 28.203 36.2776 29.8716 34.259 29.8716Z" fill="#B2AEA9"/>
<path d="M14.6565 25.9742C14.4931 25.9742 14.3414 25.8926 14.2597 25.7409C14.143 25.5308 14.2364 25.2625 14.4464 25.1458C15.0765 24.819 15.94 24.2006 16.4301 23.1504C17.0602 21.8086 16.8852 20.35 16.6168 20.2333C16.5468 20.1983 16.2901 20.3383 16.1267 20.42C15.7183 20.63 15.1465 20.9217 14.4814 20.7C13.828 20.4783 13.5129 19.9066 13.3613 19.6265C12.3578 17.8179 12.031 13.0921 13.0695 10.7351C13.4196 9.9533 13.8863 9.48655 14.4698 9.34653C15.0649 9.20651 15.5549 9.45155 15.9517 9.64992C16.2784 9.81327 16.4418 9.88328 16.5351 9.82494C16.9435 9.5799 16.9318 8.07466 16.3484 6.88446C15.8467 5.83429 14.9832 5.22753 14.3414 4.90081C14.1314 4.79579 14.038 4.52742 14.1547 4.31738C14.2597 4.10735 14.5281 4.01399 14.7381 4.13068C15.4966 4.51574 16.5234 5.23919 17.1302 6.51107C17.737 7.77127 18.0287 9.94162 16.9785 10.5834C16.4534 10.9101 15.94 10.6534 15.5433 10.4434C15.2399 10.2917 14.9482 10.14 14.6681 10.21C14.2831 10.3033 14.0147 10.7468 13.863 11.0968C12.9529 13.1505 13.2329 17.6195 14.1197 19.2065C14.2714 19.4748 14.4464 19.7666 14.7615 19.8716C15.0532 19.9766 15.3332 19.8482 15.73 19.6382C16.115 19.4398 16.5468 19.2181 17.0018 19.4398C17.982 19.9066 17.9237 22.0186 17.2236 23.5238C16.6285 24.8074 15.6016 25.5308 14.8432 25.9276C14.7965 25.9626 14.7265 25.9742 14.6565 25.9742Z" fill="#3D3D3C"/>
<path d="M13.2801 11.5287L5.39214 11.5637C5.1471 11.5637 4.94873 11.3654 4.94873 11.132C4.94873 10.8869 5.1471 10.6886 5.38047 10.6886L13.2684 10.6536C13.5135 10.6536 13.7118 10.8519 13.7118 11.0853C13.7235 11.3304 13.5251 11.5287 13.2801 11.5287Z" fill="#3D3D3C"/>
<path d="M13.3145 19.4167L5.42657 19.4517C5.18153 19.4517 4.98315 19.2534 4.98315 19.02C4.98315 18.775 5.18152 18.5766 5.41489 18.5766L13.3028 18.5416C13.5479 18.5416 13.7462 18.74 13.7462 18.9733C13.7462 19.2067 13.5595 19.4167 13.3145 19.4167Z" fill="#3D3D3C"/>
<path d="M23.8508 25.9396C23.7808 25.9396 23.7108 25.9279 23.6524 25.8929C22.894 25.5078 21.8671 24.7844 21.2604 23.5125C20.5369 22.0189 20.4669 19.9069 21.4471 19.4285C21.9021 19.2068 22.3339 19.4285 22.7189 19.6152C23.1157 19.8136 23.3957 19.9419 23.6874 19.8369C24.0142 19.7202 24.2008 19.3702 24.3175 19.1601C25.181 17.5615 25.426 13.0925 24.5042 11.0505C24.3409 10.7004 24.0725 10.257 23.6874 10.1753C23.4541 10.117 23.3024 9.88363 23.3607 9.65026C23.419 9.41689 23.6524 9.2652 23.8858 9.32354C24.4692 9.46357 24.9476 9.91863 25.2977 10.7004C26.3595 13.0458 26.0678 17.7716 25.0877 19.5919C24.936 19.8719 24.6209 20.4553 23.9791 20.677C23.314 20.9104 22.7423 20.6187 22.3339 20.4087C22.1705 20.327 21.9021 20.1986 21.8438 20.222C21.5754 20.3503 21.4237 21.8089 22.0655 23.1391C22.5672 24.1893 23.4307 24.7961 24.0725 25.1228C24.2825 25.2278 24.3759 25.4962 24.2592 25.7062C24.1658 25.8462 24.0142 25.9396 23.8508 25.9396Z" fill="#3D3D3C"/>
<path d="M22.0313 9.74339C21.8446 9.74339 21.6813 9.62671 21.6112 9.44002C20.6661 6.62789 22.8481 4.44587 23.5599 4.08414C23.7699 3.96746 24.0383 4.06081 24.155 4.27084C24.2717 4.48088 24.1783 4.74925 23.9683 4.86593C23.6532 5.02929 21.6463 6.76791 22.4514 9.15996C22.5331 9.39334 22.4047 9.63838 22.1713 9.72006C22.1247 9.73173 22.078 9.74339 22.0313 9.74339Z" fill="#3D3D3C"/>
<path d="M32.9883 11.4471L25.1004 11.4821C24.8554 11.4821 24.657 11.2838 24.657 11.0504C24.657 10.8053 24.8554 10.607 25.0887 10.607L32.9767 10.572C33.2217 10.572 33.4201 10.7703 33.4201 11.0037C33.4317 11.2487 33.2334 11.4471 32.9883 11.4471Z" fill="#3D3D3C"/>
<path d="M33.0228 19.3348L25.1348 19.3698C24.8898 19.3698 24.6914 19.1715 24.6914 18.9381C24.6914 18.6931 24.8898 18.4947 25.1231 18.4947L33.0111 18.4597C33.2561 18.4597 33.4545 18.6581 33.4545 18.8914C33.4662 19.1365 33.2678 19.3348 33.0228 19.3348Z" fill="#3D3D3C"/>
</svg>

                        </div>
                        {/* Contactless Icon */}
                        <div className="w-8 h-8 opacity-60">
                          <svg className="w-full h-full" viewBox="0 0 24 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <circle cx="3" cy="8" r="1.5" fill="currentColor"/>
                            <path d="M7 5Q8.5 8 7 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"/>
                            <path d="M11 3Q13 8 11 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"/>
                            <path d="M15 1Q18 8 15 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none"/>
                          </svg>
                        </div>
                      </div>

                      {/* Footer: Card Number */}
                      <div  >
                        <p className="font-mono text-xl top359 text-gray-100">
                          5495 7381 3759 2321
                        </p>
                      </div>

                      {/* Decorative Blurred Mastercard Logo (Top Right) */}
                      <div className="absolute bottom-6 right-5 w-12 h-8 opacity-70 blur-[2px]">
                      <svg width="47" height="36" viewBox="0 0 47 36" fill="none" xmlns="http://www.w3.org/2000/svg">
<path fill-rule="evenodd" clip-rule="evenodd" d="M13.2768 32.0955V33.9999V35.9042H12.4383V35.4418C12.1723 35.7848 11.7688 36 11.2202 36C10.1388 36 9.29109 35.1636 9.29109 33.9999C9.29109 32.837 10.1388 31.9997 11.2202 31.9997C11.7688 31.9997 12.1723 32.215 12.4383 32.5579V32.0955H13.2768ZM11.3246 32.7804C10.5987 32.7804 10.1545 33.3304 10.1545 33.9999C10.1545 34.6693 10.5987 35.2193 11.3246 35.2193C12.0181 35.2193 12.4863 34.693 12.4863 33.9999C12.4863 33.3067 12.0181 32.7804 11.3246 32.7804ZM41.6126 33.9999C41.6126 33.3304 42.0567 32.7804 42.7826 32.7804C43.477 32.7804 43.9443 33.3067 43.9443 33.9999C43.9443 34.693 43.477 35.2193 42.7826 35.2193C42.0567 35.2193 41.6126 34.6693 41.6126 33.9999ZM44.7357 30.566V33.9999V35.9042H43.8963V35.4418C43.6303 35.7848 43.2268 36 42.6782 36C41.5969 36 40.7491 35.1636 40.7491 33.9999C40.7491 32.837 41.5969 31.9997 42.6782 31.9997C43.2268 31.9997 43.6303 32.215 43.8963 32.5579V30.566H44.7357ZM23.6852 32.7412C24.2255 32.7412 24.5727 33.076 24.6613 33.6651H22.6602C22.7497 33.1152 23.0877 32.7412 23.6852 32.7412ZM21.781 33.9999C21.781 32.8124 22.5715 31.9997 23.7018 31.9997C24.7823 31.9997 25.5248 32.8124 25.5331 33.9999C25.5331 34.1111 25.5248 34.2151 25.5165 34.3182H22.6528C22.7737 35.004 23.266 35.2512 23.8062 35.2512C24.1931 35.2512 24.605 35.1071 24.9282 34.8526L25.3391 35.4664C24.8709 35.8568 24.339 36 23.7582 36C22.6038 36 21.781 35.2111 21.781 33.9999ZM33.8268 33.9999C33.8268 33.3304 34.271 32.7804 34.9968 32.7804C35.6903 32.7804 36.1585 33.3067 36.1585 33.9999C36.1585 34.693 35.6903 35.2193 34.9968 35.2193C34.271 35.2193 33.8268 34.6693 33.8268 33.9999ZM36.949 32.0955V33.9999V35.9042H36.1105V35.4418C35.8437 35.7848 35.441 36 34.8925 36C33.8111 36 32.9633 35.1636 32.9633 33.9999C32.9633 32.837 33.8111 31.9997 34.8925 31.9997C35.441 31.9997 35.8437 32.215 36.1105 32.5579V32.0955H36.949ZM29.0912 33.9999C29.0912 35.1554 29.9057 36 31.1487 36C31.7295 36 32.1164 35.8723 32.5357 35.5458L32.1331 34.8764C31.8182 35.0998 31.4876 35.2193 31.1237 35.2193C30.4542 35.2111 29.962 34.7332 29.962 33.9999C29.962 33.2666 30.4542 32.7887 31.1237 32.7805C31.4876 32.7805 31.8182 32.8999 32.1331 33.1234L32.5357 32.4539C32.1164 32.1274 31.7295 31.9997 31.1487 31.9997C29.9057 31.9997 29.0912 32.8443 29.0912 33.9999ZM38.8854 32.5579C39.1033 32.2232 39.4183 31.9997 39.9021 31.9997C40.0721 31.9997 40.314 32.0317 40.4996 32.1037L40.2411 32.8844C40.0638 32.8124 39.8864 32.7887 39.7165 32.7887C39.168 32.7887 38.8937 33.1389 38.8937 33.7691V35.9042H38.0543V32.0955H38.8854V32.5579ZM17.424 32.3983C17.0205 32.1356 16.4645 31.9997 15.8514 31.9997C14.8743 31.9997 14.2454 32.4621 14.2454 33.2191C14.2454 33.8403 14.7136 34.2233 15.5762 34.3428L15.9723 34.3984C16.4322 34.4623 16.6492 34.5818 16.6492 34.797C16.6492 35.0916 16.3426 35.2594 15.7701 35.2594C15.1892 35.2594 14.77 35.0761 14.4874 34.8608L14.0921 35.5057C14.552 35.8404 15.1329 36 15.7618 36C16.8755 36 17.521 35.482 17.521 34.7569C17.521 34.0874 17.0131 33.7372 16.1736 33.6177L15.7784 33.5612C15.4155 33.5137 15.1246 33.4426 15.1246 33.1872C15.1246 32.9081 15.3989 32.7412 15.8587 32.7412C16.351 32.7412 16.8275 32.9246 17.0611 33.0677L17.424 32.3983ZM27.2277 32.5579C27.4447 32.2232 27.7596 31.9997 28.2435 31.9997C28.4134 31.9997 28.6553 32.0317 28.841 32.1037L28.5824 32.8844C28.4051 32.8124 28.2278 32.7887 28.0579 32.7887C27.5093 32.7887 27.235 33.1389 27.235 33.7691V35.9042H26.3965V32.0955H27.2277V32.5579ZM21.0873 32.0955H19.716V30.9399H18.8682V32.0955H18.0861V32.8525H18.8682V34.59C18.8682 35.4737 19.2155 36 20.2073 36C20.5711 36 20.9904 35.8887 21.2563 35.7054L21.0144 34.9958C20.7641 35.139 20.4899 35.2111 20.2719 35.2111C19.8527 35.2111 19.716 34.9557 19.716 34.5735V32.8525H21.0873V32.0955ZM8.54949 33.5137V35.9042H7.70174V33.7846C7.70174 33.1389 7.42747 32.7805 6.85492 32.7805C6.29807 32.7805 5.91114 33.1316 5.91114 33.7928V35.9042H5.06339V33.7846C5.06339 33.1389 4.78173 32.7805 4.22488 32.7805C3.65141 32.7805 3.28017 33.1316 3.28017 33.7928V35.9042H2.43335L2.43335 32.0955H3.27278V32.5652C3.58769 32.1192 3.99032 31.9997 4.40219 31.9997C4.99136 31.9997 5.41062 32.2551 5.67657 32.6774C6.03211 32.1429 6.54002 31.9915 7.03223 31.9997C7.96863 32.0079 8.54949 32.6136 8.54949 33.5137Z" fill="white"/>
<path d="M29.8548 25.6237H17.146V3.06677H29.8548V25.6237Z" fill="#FF5F00"/>
<path d="M17.9523 14.3457C17.9523 9.7699 20.1215 5.69393 23.4995 3.06722C21.0293 1.14644 17.9116 -1.33514e-05 14.5234 -1.33514e-05C6.50215 -1.33514e-05 0 6.42266 0 14.3457C0 22.2687 6.50215 28.6913 14.5234 28.6913C17.9116 28.6913 21.0293 27.5449 23.4995 25.6241C20.1215 22.9974 17.9523 18.9214 17.9523 14.3457Z" fill="#EB001B"/>
<path d="M47 14.3457C47 22.2687 40.4978 28.6913 32.4766 28.6913C29.0884 28.6913 25.9707 27.5449 23.4995 25.6241C26.8785 22.9974 29.0477 18.9214 29.0477 14.3457C29.0477 9.7699 26.8785 5.69393 23.4995 3.06722C25.9707 1.14644 29.0884 -1.33514e-05 32.4766 -1.33514e-05C40.4978 -1.33514e-05 47 6.42266 47 14.3457Z" fill="#F79E1B"/>
</svg>

                          </div>
                    </div>

                    {/* CARD 2: Glass Card (Foreground) */}
                    {wallet.cards.length > 1 && (
                      <div className="glass-card absolute top-[190px] left-0 right-0 h-[240px] rounded-3xl p-7 z-10 border border-white/40 flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1 mx-4">
                        {/* Top Section */}
                        <div className="relative">
                          <div className="flex items-baseline gap-2 mb-6">
                            <span className="text-2xl font-bold tracking-tight text-white drop-shadow-sm">Maglo.</span>
                            <span className="text-white/50 text-lg font-light">|</span>
                            <span className="text-white/90 text-sm font-medium drop-shadow-sm">Commercial Bank</span>
                          </div>

                          

                          {/* Middle Icons */}
                          <div className="flex justify-between items-center">
                            {/* Chip */}
                            <div className="w-12 h-10 overflow-hidden rounded opacity-90 mix-blend-hard-light">
                            <svg width="38" height="30" viewBox="0 0 38 30" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M34.259 29.8716L3.79234 29.9999C1.77368 30.0116 0.105076 28.3547 0.0934075 26.336L6.12548e-05 3.82735C-0.0116073 1.80869 1.64533 0.140085 3.66399 0.128416L34.1306 6.12548e-05C36.1493 -0.0116073 37.8179 1.64533 37.8295 3.66399L37.9229 26.1727C37.9346 28.203 36.2776 29.8716 34.259 29.8716Z" fill="#B2AEA9"/>
<path d="M14.6565 25.9742C14.4931 25.9742 14.3414 25.8926 14.2597 25.7409C14.143 25.5308 14.2364 25.2625 14.4464 25.1458C15.0765 24.819 15.94 24.2006 16.4301 23.1504C17.0602 21.8086 16.8852 20.35 16.6168 20.2333C16.5468 20.1983 16.2901 20.3383 16.1267 20.42C15.7183 20.63 15.1465 20.9217 14.4814 20.7C13.828 20.4783 13.5129 19.9066 13.3613 19.6265C12.3578 17.8179 12.031 13.0921 13.0695 10.7351C13.4196 9.9533 13.8863 9.48655 14.4698 9.34653C15.0649 9.20651 15.5549 9.45155 15.9517 9.64992C16.2784 9.81327 16.4418 9.88328 16.5351 9.82494C16.9435 9.5799 16.9318 8.07466 16.3484 6.88446C15.8467 5.83429 14.9832 5.22753 14.3414 4.90081C14.1314 4.79579 14.038 4.52742 14.1547 4.31738C14.2597 4.10735 14.5281 4.01399 14.7381 4.13068C15.4966 4.51574 16.5234 5.23919 17.1302 6.51107C17.737 7.77127 18.0287 9.94162 16.9785 10.5834C16.4534 10.9101 15.94 10.6534 15.5433 10.4434C15.2399 10.2917 14.9482 10.14 14.6681 10.21C14.2831 10.3033 14.0147 10.7468 13.863 11.0968C12.9529 13.1505 13.2329 17.6195 14.1197 19.2065C14.2714 19.4748 14.4464 19.7666 14.7615 19.8716C15.0532 19.9766 15.3332 19.8482 15.73 19.6382C16.115 19.4398 16.5468 19.2181 17.0018 19.4398C17.982 19.9066 17.9237 22.0186 17.2236 23.5238C16.6285 24.8074 15.6016 25.5308 14.8432 25.9276C14.7965 25.9626 14.7265 25.9742 14.6565 25.9742Z" fill="#3D3D3C"/>
<path d="M13.2801 11.5287L5.39214 11.5637C5.1471 11.5637 4.94873 11.3654 4.94873 11.132C4.94873 10.8869 5.1471 10.6886 5.38047 10.6886L13.2684 10.6536C13.5135 10.6536 13.7118 10.8519 13.7118 11.0853C13.7235 11.3304 13.5251 11.5287 13.2801 11.5287Z" fill="#3D3D3C"/>
<path d="M13.3145 19.4167L5.42657 19.4517C5.18153 19.4517 4.98315 19.2534 4.98315 19.02C4.98315 18.775 5.18152 18.5766 5.41489 18.5766L13.3028 18.5416C13.5479 18.5416 13.7462 18.74 13.7462 18.9733C13.7462 19.2067 13.5595 19.4167 13.3145 19.4167Z" fill="#3D3D3C"/>
<path d="M23.8508 25.9396C23.7808 25.9396 23.7108 25.9279 23.6524 25.8929C22.894 25.5078 21.8671 24.7844 21.2604 23.5125C20.5369 22.0189 20.4669 19.9069 21.4471 19.4285C21.9021 19.2068 22.3339 19.4285 22.7189 19.6152C23.1157 19.8136 23.3957 19.9419 23.6874 19.8369C24.0142 19.7202 24.2008 19.3702 24.3175 19.1601C25.181 17.5615 25.426 13.0925 24.5042 11.0505C24.3409 10.7004 24.0725 10.257 23.6874 10.1753C23.4541 10.117 23.3024 9.88363 23.3607 9.65026C23.419 9.41689 23.6524 9.2652 23.8858 9.32354C24.4692 9.46357 24.9476 9.91863 25.2977 10.7004C26.3595 13.0458 26.0678 17.7716 25.0877 19.5919C24.936 19.8719 24.6209 20.4553 23.9791 20.677C23.314 20.9104 22.7423 20.6187 22.3339 20.4087C22.1705 20.327 21.9021 20.1986 21.8438 20.222C21.5754 20.3503 21.4237 21.8089 22.0655 23.1391C22.5672 24.1893 23.4307 24.7961 24.0725 25.1228C24.2825 25.2278 24.3759 25.4962 24.2592 25.7062C24.1658 25.8462 24.0142 25.9396 23.8508 25.9396Z" fill="#3D3D3C"/>
<path d="M22.0313 9.74339C21.8446 9.74339 21.6813 9.62671 21.6112 9.44002C20.6661 6.62789 22.8481 4.44587 23.5599 4.08414C23.7699 3.96746 24.0383 4.06081 24.155 4.27084C24.2717 4.48088 24.1783 4.74925 23.9683 4.86593C23.6532 5.02929 21.6463 6.76791 22.4514 9.15996C22.5331 9.39334 22.4047 9.63838 22.1713 9.72006C22.1247 9.73173 22.078 9.74339 22.0313 9.74339Z" fill="#3D3D3C"/>
<path d="M32.9883 11.4471L25.1004 11.4821C24.8554 11.4821 24.657 11.2838 24.657 11.0504C24.657 10.8053 24.8554 10.607 25.0887 10.607L32.9767 10.572C33.2217 10.572 33.4201 10.7703 33.4201 11.0037C33.4317 11.2487 33.2334 11.4471 32.9883 11.4471Z" fill="#3D3D3C"/>
<path d="M33.0228 19.3348L25.1348 19.3698C24.8898 19.3698 24.6914 19.1715 24.6914 18.9381C24.6914 18.6931 24.8898 18.4947 25.1231 18.4947L33.0111 18.4597C33.2561 18.4597 33.4545 18.6581 33.4545 18.8914C33.4662 19.1365 33.2678 19.3348 33.0228 19.3348Z" fill="#3D3D3C"/>
</svg>

                            </div>
                            {/* Contactless */}
                            <div className="w-8 h-8 opacity-60">
                            <svg width="34" height="33" viewBox="0 0 34 33" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M17.2266 6.75129C21.93 12.6638 21.93 20.35 17.2266 26.2625M22.1567 2.75C28.7867 11.0825 28.7867 21.9175 22.1567 30.25M12.0558 9.33631C15.5125 13.6676 15.5125 19.3188 12.0558 23.65M6.87079 12.925C8.59912 15.0975 8.59912 17.9163 6.87079 20.0888" stroke="#363B41" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>

                            </div>
                          </div>
                        </div>

                        {/* Bottom Section */}
                        <div className="flex flex-col gap-3">
                          {/* Card Number & Mask */}
                          <p className="font-mono text-xl tracking-widest text-gray-900 font-bold">
                            {wallet.cards[1].cardNumber || '85952548****'}
                          </p>
                          
                          <div className="flex justify-between items-end">
                            {/* Expiry */}
                            <div className="flex flex-col"> 
                              <span className="text-sm text-gray-600 font-mono font-bold">
                                {wallet.cards[1].expiryDate || '09/25'}
                              </span>
                            </div>
                            {/* Visa Logo */}
                            <div className="w-14 h-8 bg-white/50 rounded flex items-center justify-center p-1 border border-white/20">
                              <i className="fab fa-cc-visa text-2xl text-blue-900"></i>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>
                ) : (
                  <div className="relative w-full max-w-[400px] h-[450px] mx-auto">
                    {/* Default Black Card */}
                    <div className="absolute top-0 left-0 right-0 h-[240px]  rounded-3xl p-7 text-white shadow-xl z-0 flex flex-col justify-between bg-black ">
                      {/* Header: Brand & Bank Name */}
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold tracking-tight">Maglo.</span>
                        <span className="text-white/30 text-lg font-light">|</span>
                        <span className="text-white/50 text-sm font-medium">Universal Bank</span>
                      </div>

                      {/* Middle: Chip & Contactless */}
                      <div className="flex justify-between items-center mt-2">
                        {/* Chip Icon */}
                        <div className="w-12 h-10 overflow-hidden rounded">
                        <svg width="38" height="30" viewBox="0 0 38 30" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M34.259 29.8716L3.79234 29.9999C1.77368 30.0116 0.105076 28.3547 0.0934075 26.336L6.12548e-05 3.82735C-0.0116073 1.80869 1.64533 0.140085 3.66399 0.128416L34.1306 6.12548e-05C36.1493 -0.0116073 37.8179 1.64533 37.8295 3.66399L37.9229 26.1727C37.9346 28.203 36.2776 29.8716 34.259 29.8716Z" fill="#B2AEA9"/>
<path d="M14.6565 25.9742C14.4931 25.9742 14.3414 25.8926 14.2597 25.7409C14.143 25.5308 14.2364 25.2625 14.4464 25.1458C15.0765 24.819 15.94 24.2006 16.4301 23.1504C17.0602 21.8086 16.8852 20.35 16.6168 20.2333C16.5468 20.1983 16.2901 20.3383 16.1267 20.42C15.7183 20.63 15.1465 20.9217 14.4814 20.7C13.828 20.4783 13.5129 19.9066 13.3613 19.6265C12.3578 17.8179 12.031 13.0921 13.0695 10.7351C13.4196 9.9533 13.8863 9.48655 14.4698 9.34653C15.0649 9.20651 15.5549 9.45155 15.9517 9.64992C16.2784 9.81327 16.4418 9.88328 16.5351 9.82494C16.9435 9.5799 16.9318 8.07466 16.3484 6.88446C15.8467 5.83429 14.9832 5.22753 14.3414 4.90081C14.1314 4.79579 14.038 4.52742 14.1547 4.31738C14.2597 4.10735 14.5281 4.01399 14.7381 4.13068C15.4966 4.51574 16.5234 5.23919 17.1302 6.51107C17.737 7.77127 18.0287 9.94162 16.9785 10.5834C16.4534 10.9101 15.94 10.6534 15.5433 10.4434C15.2399 10.2917 14.9482 10.14 14.6681 10.21C14.2831 10.3033 14.0147 10.7468 13.863 11.0968C12.9529 13.1505 13.2329 17.6195 14.1197 19.2065C14.2714 19.4748 14.4464 19.7666 14.7615 19.8716C15.0532 19.9766 15.3332 19.8482 15.73 19.6382C16.115 19.4398 16.5468 19.2181 17.0018 19.4398C17.982 19.9066 17.9237 22.0186 17.2236 23.5238C16.6285 24.8074 15.6016 25.5308 14.8432 25.9276C14.7965 25.9626 14.7265 25.9742 14.6565 25.9742Z" fill="#3D3D3C"/>
<path d="M13.2801 11.5287L5.39214 11.5637C5.1471 11.5637 4.94873 11.3654 4.94873 11.132C4.94873 10.8869 5.1471 10.6886 5.38047 10.6886L13.2684 10.6536C13.5135 10.6536 13.7118 10.8519 13.7118 11.0853C13.7235 11.3304 13.5251 11.5287 13.2801 11.5287Z" fill="#3D3D3C"/>
<path d="M13.3145 19.4167L5.42657 19.4517C5.18153 19.4517 4.98315 19.2534 4.98315 19.02C4.98315 18.775 5.18152 18.5766 5.41489 18.5766L13.3028 18.5416C13.5479 18.5416 13.7462 18.74 13.7462 18.9733C13.7462 19.2067 13.5595 19.4167 13.3145 19.4167Z" fill="#3D3D3C"/>
<path d="M23.8508 25.9396C23.7808 25.9396 23.7108 25.9279 23.6524 25.8929C22.894 25.5078 21.8671 24.7844 21.2604 23.5125C20.5369 22.0189 20.4669 19.9069 21.4471 19.4285C21.9021 19.2068 22.3339 19.4285 22.7189 19.6152C23.1157 19.8136 23.3957 19.9419 23.6874 19.8369C24.0142 19.7202 24.2008 19.3702 24.3175 19.1601C25.181 17.5615 25.426 13.0925 24.5042 11.0505C24.3409 10.7004 24.0725 10.257 23.6874 10.1753C23.4541 10.117 23.3024 9.88363 23.3607 9.65026C23.419 9.41689 23.6524 9.2652 23.8858 9.32354C24.4692 9.46357 24.9476 9.91863 25.2977 10.7004C26.3595 13.0458 26.0678 17.7716 25.0877 19.5919C24.936 19.8719 24.6209 20.4553 23.9791 20.677C23.314 20.9104 22.7423 20.6187 22.3339 20.4087C22.1705 20.327 21.9021 20.1986 21.8438 20.222C21.5754 20.3503 21.4237 21.8089 22.0655 23.1391C22.5672 24.1893 23.4307 24.7961 24.0725 25.1228C24.2825 25.2278 24.3759 25.4962 24.2592 25.7062C24.1658 25.8462 24.0142 25.9396 23.8508 25.9396Z" fill="#3D3D3C"/>
<path d="M22.0313 9.74339C21.8446 9.74339 21.6813 9.62671 21.6112 9.44002C20.6661 6.62789 22.8481 4.44587 23.5599 4.08414C23.7699 3.96746 24.0383 4.06081 24.155 4.27084C24.2717 4.48088 24.1783 4.74925 23.9683 4.86593C23.6532 5.02929 21.6463 6.76791 22.4514 9.15996C22.5331 9.39334 22.4047 9.63838 22.1713 9.72006C22.1247 9.73173 22.078 9.74339 22.0313 9.74339Z" fill="#3D3D3C"/>
<path d="M32.9883 11.4471L25.1004 11.4821C24.8554 11.4821 24.657 11.2838 24.657 11.0504C24.657 10.8053 24.8554 10.607 25.0887 10.607L32.9767 10.572C33.2217 10.572 33.4201 10.7703 33.4201 11.0037C33.4317 11.2487 33.2334 11.4471 32.9883 11.4471Z" fill="#3D3D3C"/>
<path d="M33.0228 19.3348L25.1348 19.3698C24.8898 19.3698 24.6914 19.1715 24.6914 18.9381C24.6914 18.6931 24.8898 18.4947 25.1231 18.4947L33.0111 18.4597C33.2561 18.4597 33.4545 18.6581 33.4545 18.8914C33.4662 19.1365 33.2678 19.3348 33.0228 19.3348Z" fill="#3D3D3C"/>
</svg>

                        </div>
                        {/* Contactless Icon */}
                        <div className="w-8 h-8 opacity-60">
                        <svg width="34" height="33" viewBox="0 0 34 33" fill="none" xmlns="http://www.w3.org/2000/svg">
<path d="M17.2266 6.75129C21.93 12.6638 21.93 20.35 17.2266 26.2625M22.1567 2.75C28.7867 11.0825 28.7867 21.9175 22.1567 30.25M12.0558 9.33631C15.5125 13.6676 15.5125 19.3188 12.0558 23.65M6.87079 12.925C8.59912 15.0975 8.59912 17.9163 6.87079 20.0888" stroke="#363B41" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
</svg>

                        </div>
                      </div>

                      {/* Footer: Card Number */}
                      <div className="mt-4">
                        <p className="font-mono text-xl tracking-widest text-gray-100">**** **** **** ****</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Scheduled Transfers */}
              <div className="mt-6 md:mt-8">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 md:mb-6 gap-2">
                  <h3 className="text-lg font-bold">Scheduled Transfers</h3>
                  <button className="text-sm text-teal-600 font-semibold flex items-center gap-1 hover:text-teal-700">
                    View All <i className="fas fa-chevron-right text-sm"></i>
                  </button>
                </div>

                {scheduledTransfers.length > 0 ? (
                  <div className="space-y-6">
                    {scheduledTransfers.slice(0, 3).map((transfer, index) => (
                      <div key={transfer.id || index} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full overflow-hidden">
                            {transfer.avatar || transfer.image ? (
                              <img
                                src={transfer.avatar || transfer.image}
                                alt={transfer.recipient || transfer.name}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-gray-300 to-gray-400 flex items-center justify-center">
                                <span className="text-white text-xs font-bold">
                                  {(transfer.recipient || transfer.name || 'U')[0].toUpperCase()}
                                </span>
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-bold text-sm text-gray-800">{transfer.recipient || transfer.name || 'Unknown'}</p>
                            <p className="text-xs text-gray-400">
                              {transfer.date ? formatDateTime(transfer.date) : '-'}
                            </p>
                          </div>
                        </div>
                        <span className="font-bold text-gray-800">
                          {formatMoney(transfer.amount || 0, transfer.currency || 'USD')}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-8">Planlanmış transfer bulunmamaktadır.</p>
                )}
              </div>
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
