import React from 'react';
import styles from '../../styles/auth.module.css';

interface FormFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
  error?: string;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  onIconRightClick?: () => void;
  isValid?: boolean; // Cho state xanh lá (Success)
}

export const FormField = React.forwardRef<HTMLInputElement, FormFieldProps>(
  ({ label, hint, error, iconLeft, iconRight, onIconRightClick, isValid, className, ...props }, ref) => {
    let inputClasses = `${styles.input} ${className || ''}`;
    
    if (iconLeft) inputClasses += ` ${styles.inputWithLeftIcon}`;
    if (iconRight) inputClasses += ` ${styles.inputWithRightIcon}`;
    if (error) inputClasses += ` ${styles.inputError}`;
    else if (isValid) inputClasses += ` ${styles.inputSuccess}`;

    return (
      <div className={styles.fieldWrapper}>
        <label className={styles.fieldLabel}>
          <span>{label} {props.required && '*'}</span>
          {hint && <span className={styles.fieldHint}>{hint}</span>}
        </label>
        
        <div className={styles.inputContainer}>
          {iconLeft && <div className={styles.inputIconLeft}>{iconLeft}</div>}
          
          <input ref={ref} className={inputClasses} {...props} />
          
          {iconRight && (
            <button
              type="button"
              className={styles.inputIconRight}
              onClick={onIconRightClick}
              tabIndex={-1}
            >
              {iconRight}
            </button>
          )}
        </div>
        
        {error && <div className={styles.fieldErrorText}>{error}</div>}
      </div>
    );
  }
);

FormField.displayName = 'FormField';
