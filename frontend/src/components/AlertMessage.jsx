import React from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

const AlertMessage = ({ message, type = 'success', onClose }) => {
  if (!message) return null;

  const isSuccess = type === 'success';

  return (
    <div className={`alert ${isSuccess ? 'alert-success' : 'alert-danger'}`}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        {isSuccess ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
        <span>{message}</span>
      </div>
      {onClose && (
        <button onClick={onClose} className="alert-close" aria-label="Close alert">
          <X size={16} />
        </button>
      )}
    </div>
  );
};

export default AlertMessage;
