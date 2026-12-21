import React from 'react';
import { BookingStatus } from '../types';

interface StatusBadgeProps {
  status: BookingStatus;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const styles: Record<BookingStatus, { bg: string; text: string; dot: string; label: string }> = {
    pending: {
      bg: 'bg-amber-50 border-amber-200',
      text: 'text-amber-800',
      dot: 'bg-amber-500',
      label: 'Pending'
    },
    confirmed: {
      bg: 'bg-green-50 border-green-200',
      text: 'text-green-800',
      dot: 'bg-green-500',
      label: 'Confirmed'
    },
    completed: {
      bg: 'bg-blue-50 border-blue-200',
      text: 'text-blue-800',
      dot: 'bg-blue-500',
      label: 'Completed'
    },
    cancelled: {
      bg: 'bg-gray-100 border-gray-300',
      text: 'text-gray-700',
      dot: 'bg-gray-400',
      label: 'Cancelled'
    },
    rejected: {
      bg: 'bg-red-50 border-red-200',
      text: 'text-red-800',
      dot: 'bg-red-500',
      label: 'Rejected'
    }
  };

  const current = styles[status] || styles.pending;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${current.bg} ${current.text}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${current.dot}`} />
      {current.label}
    </span>
  );
};

