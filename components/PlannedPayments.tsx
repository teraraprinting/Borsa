import React from 'react';
import { useApp } from '../contexts/AppContext';
import { formatDisplayDate } from '../utils/dateUtils';
import { Clock, CheckCircle2, XCircle, Plus, Calendar } from 'lucide-react';
import { PlannedPayment } from '../types';

export const PlannedPaymentsPage = ({ onAddPayment }: { onAddPayment: () => void }) => {
    const { plannedPayments, settings, deletePlannedPayment, updatePlannedPayment, addTransaction } = useApp();

    const handleApply = (payment: PlannedPayment) => {
        // Add to transactions
        addTransaction({
            id: Date.now().toString(),
            accountId: payment.accountId,
            amount: payment.amount,
            type: 'expense',
            category: payment.category,
            date: new Date().toISOString(),
            note: `Payment for: ${payment.name}`
        });

        // Update status or schedule next
        if (payment.frequency === 'once') {
            updatePlannedPayment(payment.id, { status: 'completed' });
        } else {
            // For recurring, we would normally calculate next date
            // For this demo, we just mark it as processed for now
            alert("Payment applied! For recurring payments, the next occurrence would be scheduled automatically.");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Planned Payments</h2>
                <button
                    onClick={onAddPayment}
                    className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-semibold hover:bg-blue-700 transition-colors flex items-center space-x-2"
                >
                    <Plus size={16} />
                    <span>Schedule Payment</span>
                </button>
            </div>

            {plannedPayments.length === 0 && (
                <div className="text-center py-16 bg-white dark:bg-dark-card rounded-3xl border border-dashed border-gray-200 dark:border-gray-700">
                    <Clock className="w-16 h-16 text-gray-200 dark:text-gray-700 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">No upcoming payments</h3>
                    <p className="text-gray-500 mb-6">Schedule your bills or recurring expenses.</p>
                    <button onClick={onAddPayment} className="text-blue-600 font-bold hover:underline">Schedule One</button>
                </div>
            )}

            <div className="grid gap-4">
                {plannedPayments.map(payment => (
                    <div key={payment.id} className="bg-white dark:bg-dark-card p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${payment.status === 'completed' ? 'bg-green-100 text-green-600' : 'bg-blue-100 text-blue-600'
                                }`}>
                                <Calendar size={24} />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900 dark:text-white">{payment.name}</h3>
                                <p className="text-xs text-gray-500 uppercase font-semibold">{payment.frequency} • {payment.category}</p>
                                <p className="text-sm text-gray-400">Due: {formatDisplayDate(payment.dueDate, settings.calendar)}</p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <div className="text-right">
                                <p className="font-bold text-lg text-gray-900 dark:text-white">{payment.amount.toLocaleString()} ETB</p>
                                <span className={`text-xs px-2 py-0.5 rounded-full ${payment.status === 'completed'
                                        ? 'bg-green-100 text-green-700'
                                        : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                    {payment.status}
                                </span>
                            </div>
                            {payment.status === 'pending' && (
                                <button
                                    onClick={() => handleApply(payment)}
                                    className="p-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                                    title="Pay Now"
                                >
                                    <CheckCircle2 size={20} />
                                </button>
                            )}
                            <button
                                onClick={() => deletePlannedPayment(payment.id)}
                                className="p-2 text-gray-400 hover:text-red-500"
                            >
                                <XCircle size={20} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};
