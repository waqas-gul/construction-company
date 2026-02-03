import Swal from 'sweetalert2';

export const useSweetAlert = () => {
    const showAlert = (options) => {
        const {
            title,
            text,
            icon = 'info',
            confirmButtonText = 'OK',
            confirmButtonColor = '#3b82f6',
            showCancelButton = false,
            cancelButtonText = 'Cancel',
            cancelButtonColor = '#6b7280',
            ...restOptions
        } = options;

        return Swal.fire({
            title,
            text,
            icon,
            confirmButtonText,
            confirmButtonColor,
            showCancelButton,
            cancelButtonText,
            cancelButtonColor,
            ...restOptions
        });
    };

    // Pre-configured alert types
    const showSuccess = (title, text, options = {}) => {
        return showAlert({
            title,
            text,
            icon: 'success',
            confirmButtonColor: '#10b981',
            ...options
        });
    };

    const showError = (title, text, options = {}) => {
        return showAlert({
            title,
            text,
            icon: 'error',
            confirmButtonColor: '#ef4444',
            ...options
        });
    };

    const showWarning = (title, text, options = {}) => {
        return showAlert({
            title,
            text,
            icon: 'warning',
            confirmButtonColor: '#f59e0b',
            ...options
        });
    };

    const showInfo = (title, text, options = {}) => {
        return showAlert({
            title,
            text,
            icon: 'info',
            confirmButtonColor: '#3b82f6',
            ...options
        });
    };

    const showConfirm = (title, text, options = {}) => {
        return showAlert({
            title,
            text,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#3b82f6',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes',
            cancelButtonText: 'No',
            ...options
        });
    };

    return {
        showAlert,
        showSuccess,
        showError,
        showWarning,
        showInfo,
        showConfirm
    };
};