'use client'
export const ethereum = (typeof window !== 'undefined' && (window as any).ethereum) || null;
export const isMiniPay = ethereum?.isMiniPay || false;