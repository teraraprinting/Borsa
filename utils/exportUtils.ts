export const generateMonthlyReport = (month: string, year: number, data: any) => {
    // This utility triggers a clean, printable view of the monthly summary.
    // In a real app, we'd use jspdf, but here we can use a focused print style.

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const { income, expense, savings, transactions } = data;

    const html = `
        <html>
            <head>
                <title>Borsa Financial Report - ${month} ${year}</title>
                <style>
                    body { font-family: 'Inter', sans-serif; padding: 40px; color: #1e293b; }
                    .header { border-bottom: 2px solid #3b82f6; padding-bottom: 20px; margin-bottom: 40px; }
                    .title { font-size: 24px; font-bold: true; color: #1e293b; }
                    .summary-grid { display: grid; grid-template-cols: 1fr 1fr 1fr; gap: 20px; margin-bottom: 40px; }
                    .summary-card { padding: 20px; background: #f8fafc; border-radius: 12px; border: 1px solid #e2e8f0; }
                    .label { font-size: 12px; color: #64748b; text-transform: uppercase; margin-bottom: 5px; }
                    .value { font-size: 20px; font-weight: bold; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    th { text-align: left; padding: 12px; background: #f1f5f9; border-bottom: 1px solid #e2e8f0; }
                    td { padding: 12px; border-bottom: 1px solid #f1f5f9; font-size: 14px; }
                    .income { color: #10b981; }
                    .expense { color: #ef4444; }
                </style>
            </head>
            <body>
                <div class="header">
                    <div class="title">Borsa Monthly Record</div>
                    <div style="color: #64748b">${month} ${year} • Generated on ${new Date().toLocaleDateString()}</div>
                </div>

                <div class="summary-grid">
                    <div class="summary-card">
                        <div class="label">Total Income</div>
                        <div class="value income">${income.toLocaleString()} ETB</div>
                    </div>
                    <div class="summary-card">
                        <div class="label">Total Expense</div>
                        <div class="value expense">${expense.toLocaleString()} ETB</div>
                    </div>
                    <div class="summary-card">
                        <div class="label">Net Savings</div>
                        <div class="value" style="color: #3b82f6">${savings.toLocaleString()} ETB</div>
                    </div>
                </div>

                <h3>Detailed Transactions</h3>
                <table>
                    <thead>
                        <tr>
                            <th>Date</th>
                            <th>Category</th>
                            <th>Description</th>
                            <th>Amount</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${transactions.map((tx: any) => `
                            <tr>
                                <td>${new Date(tx.date).toLocaleDateString()}</td>
                                <td>${tx.category}</td>
                                <td>${tx.note || '-'}</td>
                                <td class="${tx.type === 'income' ? 'income' : 'expense'}">
                                    ${tx.type === 'income' ? '+' : '-'}${tx.amount.toLocaleString()}
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>

                <div style="margin-top: 60px; text-align: center; color: #94a3b8; font-size: 12px;">
                    Thank you for using Borsa - Your Financial Companion in Ethiopia.
                </div>

                <script>
                    window.onload = () => { window.print(); window.close(); }
                </script>
            </body>
        </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
};
