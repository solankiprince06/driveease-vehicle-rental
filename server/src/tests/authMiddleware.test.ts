import { describe, it, expect, vi } from 'vitest';
import { adminOnly } from '../middleware/auth.js';
import { passwordRegex } from '../utils/validationSchemas.js';
import { AppError } from '../utils/AppError.js';
import { Request, Response } from 'express';

describe('Auth & Security Validation', () => {
  describe('Strong Password Policy Regex', () => {
    it('should accept valid passwords meeting all criteria', () => {
      expect(passwordRegex.test('Valid1234')).toBe(true);
      expect(passwordRegex.test('Valid@12345')).toBe(true);
      expect(passwordRegex.test('P@ssw0rdSecure')).toBe(true);
    });

    it('should reject passwords shorter than 8 characters', () => {
      expect(passwordRegex.test('Ab1!c')).toBe(false);
      expect(passwordRegex.test('Short1A')).toBe(false);
    });

    it('should reject passwords without uppercase letters', () => {
      expect(passwordRegex.test('alllowercase123')).toBe(false);
    });

    it('should reject passwords without lowercase letters', () => {
      expect(passwordRegex.test('ALLUPPERCASE123')).toBe(false);
    });

    it('should reject passwords without numbers', () => {
      expect(passwordRegex.test('NoNumbersHereAtAll')).toBe(false);
    });
  });

  describe('adminOnly Middleware', () => {
    it('should call next() without error if user role is admin', () => {
      const mockReq = {
        user: { role: 'admin' }
      } as unknown as Request;
      const mockRes = {} as unknown as Response;
      const next = vi.fn();

      adminOnly(mockReq, mockRes, next);
      expect(next).toHaveBeenCalledWith();
    });

    it('should pass AppError with 403 status if user role is user', () => {
      const mockReq = {
        user: { role: 'user' }
      } as unknown as Request;
      const mockRes = {} as unknown as Response;
      const next = vi.fn();

      adminOnly(mockReq, mockRes, next);
      expect(next).toHaveBeenCalledTimes(1);
      const err = next.mock.calls[0][0];
      expect(err).toBeInstanceOf(AppError);
      expect(err.statusCode).toBe(403);
    });

    it('should pass AppError with 403 status if user is undefined', () => {
      const mockReq = {} as unknown as Request;
      const mockRes = {} as unknown as Response;
      const next = vi.fn();

      adminOnly(mockReq, mockRes, next);
      expect(next).toHaveBeenCalledTimes(1);
      const err = next.mock.calls[0][0];
      expect(err.statusCode).toBe(403);
    });
  });
});

