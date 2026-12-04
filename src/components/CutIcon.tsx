import React from 'react';
import type { CutId } from '../types/ring';

export const CutIcon: React.FC<{ cut: CutId }> = ({ cut }) => {
  switch (cut) {
    case 'round':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <circle cx="14" cy="14" r="10.5" stroke="currentColor" strokeWidth="1.2" />
          <polygon
            points="14,7.5 18.6,9.4 20.5,14 18.6,18.6 14,20.5 9.4,18.6 7.5,14 9.4,9.4"
            stroke="currentColor"
            strokeWidth="0.95"
          />
          <line x1="14" y1="3.5" x2="14" y2="7.5" stroke="currentColor" strokeWidth="0.8" />
          <line x1="14" y1="20.5" x2="14" y2="24.5" stroke="currentColor" strokeWidth="0.8" />
          <line x1="3.5" y1="14" x2="7.5" y2="14" stroke="currentColor" strokeWidth="0.8" />
          <line x1="20.5" y1="14" x2="24.5" y2="14" stroke="currentColor" strokeWidth="0.8" />
        </svg>
      );
    case 'oval':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <ellipse cx="14" cy="14" rx="7.6" ry="11" stroke="currentColor" strokeWidth="1.2" />
          <ellipse cx="14" cy="14" rx="4.2" ry="6.6" stroke="currentColor" strokeWidth="0.95" />
          <line x1="14" y1="3" x2="14" y2="7.4" stroke="currentColor" strokeWidth="0.8" />
          <line x1="14" y1="20.6" x2="14" y2="25" stroke="currentColor" strokeWidth="0.8" />
          <line x1="6.4" y1="14" x2="9.8" y2="14" stroke="currentColor" strokeWidth="0.8" />
          <line x1="18.2" y1="14" x2="21.6" y2="14" stroke="currentColor" strokeWidth="0.8" />
        </svg>
      );
    case 'emerald':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <polygon
            points="9.5,3.5 18.5,3.5 21.5,6.5 21.5,21.5 18.5,24.5 9.5,24.5 6.5,21.5 6.5,6.5"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <polygon
            points="11,6.8 17,6.8 18.8,8.6 18.8,19.4 17,21.2 11,21.2 9.2,19.4 9.2,8.6"
            stroke="currentColor"
            strokeWidth="0.95"
          />
          <line x1="9.5" y1="3.5" x2="11" y2="6.8" stroke="currentColor" strokeWidth="0.8" />
          <line x1="18.5" y1="3.5" x2="17" y2="6.8" stroke="currentColor" strokeWidth="0.8" />
          <line x1="9.5" y1="24.5" x2="11" y2="21.2" stroke="currentColor" strokeWidth="0.8" />
          <line x1="18.5" y1="24.5" x2="17" y2="21.2" stroke="currentColor" strokeWidth="0.8" />
        </svg>
      );
    case 'princess':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <rect x="5" y="5" width="18" height="18" stroke="currentColor" strokeWidth="1.2" />
          <rect x="8.8" y="8.8" width="10.4" height="10.4" stroke="currentColor" strokeWidth="0.95" />
          <line x1="5" y1="5" x2="8.8" y2="8.8" stroke="currentColor" strokeWidth="0.8" />
          <line x1="23" y1="5" x2="19.2" y2="8.8" stroke="currentColor" strokeWidth="0.8" />
          <line x1="5" y1="23" x2="8.8" y2="19.2" stroke="currentColor" strokeWidth="0.8" />
          <line x1="23" y1="23" x2="19.2" y2="19.2" stroke="currentColor" strokeWidth="0.8" />
        </svg>
      );
    case 'pear':
      return (
        <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M14 3.2 C18.5 10.2, 21.2 14.2, 21.2 17.8 C21.2 21.8, 18 24.8, 14 24.8 C10 24.8, 6.8 21.8, 6.8 17.8 C6.8 14.2, 9.5 10.2, 14 3.2 Z"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M14 8.2 C16.6 12.6, 18 15.1, 18 17.5 C18 19.9, 16.2 21.6, 14 21.6 C11.8 21.6, 10 19.9, 10 17.5 C10 15.1, 11.4 12.6, 14 8.2 Z"
            stroke="currentColor"
            strokeWidth="0.95"
          />
        </svg>
      );
  }
};
