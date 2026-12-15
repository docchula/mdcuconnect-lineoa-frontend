import { test, describe } from 'node:test';
import assert from 'node:assert';
import { toThaiRegisterError, REGISTER_ERROR_MESSAGES } from '../lib/errorMessages.ts';

describe('toThaiRegisterError', () => {
  const cases = [
    [400, 'accessToken, studentId, and email are required.', REGISTER_ERROR_MESSAGES.missingFields],
    [400, 'Student ID must be a 10-digit number.', REGISTER_ERROR_MESSAGES.invalidStudentId],
    [400, 'Email must be a @docchula.com address.', REGISTER_ERROR_MESSAGES.invalidEmail],
    [400, 'Invalid LINE access token.', REGISTER_ERROR_MESSAGES.invalidLineToken],
    [400, 'Could not retrieve user ID from LINE.', REGISTER_ERROR_MESSAGES.invalidLineToken],
    [500, 'Failed to connect to LINE service.', REGISTER_ERROR_MESSAGES.lineUnavailable],
  ];

  for (const [status, backendError, expected] of cases) {
    test(`maps "${backendError}"`, () => {
      assert.strictEqual(toThaiRegisterError(status, backendError), expected);
    });
  }

  test('unknown 4xx message falls back to badRequest', () => {
    assert.strictEqual(toThaiRegisterError(400, 'Something new'), REGISTER_ERROR_MESSAGES.badRequest);
  });

  test('unknown 5xx or missing body falls back to serverError', () => {
    assert.strictEqual(toThaiRegisterError(502), REGISTER_ERROR_MESSAGES.serverError);
    assert.strictEqual(toThaiRegisterError(500, undefined), REGISTER_ERROR_MESSAGES.serverError);
  });

  test('never returns the raw English backend message', () => {
    assert.notStrictEqual(toThaiRegisterError(400, 'Some English error'), 'Some English error');
  });
});
