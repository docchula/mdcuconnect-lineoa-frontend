/**
 * Thai user-facing messages for the registration flow.
 *
 * The backend always responds with `{"error": "<English message>"}`; the
 * frontend is responsible for showing Thai text. Known backend messages are
 * mapped exactly (see mdcuconnect-lineoa-backend profiles/views.py), and
 * anything unknown falls back to a message based on the HTTP status.
 */

export const REGISTER_ERROR_MESSAGES = {
  missingFields: 'กรุณากรอกข้อมูลให้ครบถ้วน',
  invalidStudentId: 'รหัสนิสิตต้องเป็นตัวเลข 10 หลัก',
  invalidEmail: 'อีเมลต้องลงท้ายด้วย @docchula.com เท่านั้น',
  invalidLineToken: 'เซสชัน LINE หมดอายุหรือไม่ถูกต้อง กรุณาปิดแล้วเปิดหน้านี้ใหม่อีกครั้ง',
  lineUnavailable: 'ไม่สามารถเชื่อมต่อกับ LINE ได้ในขณะนี้ กรุณาลองใหม่ภายหลัง',
  alreadyRegistered: 'รหัสนิสิตหรืออีเมลนี้ลงทะเบียนกับบัญชี LINE อื่นแล้ว',
  tooManyAttempts: 'ลงทะเบียนบ่อยเกินไป กรุณาลองใหม่ในอีก 1 ชั่วโมง',
  badRequest: 'ข้อมูลไม่ถูกต้อง กรุณาตรวจสอบแล้วลองใหม่อีกครั้ง',
  serverError: 'ระบบขัดข้องชั่วคราว กรุณาลองใหม่ภายหลัง',
  network: 'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่อีกครั้ง',
  unknown: 'ลงทะเบียนไม่สำเร็จ กรุณาลองใหม่อีกครั้ง',
  noAccessToken: 'ไม่สามารถดึงข้อมูลบัญชี LINE ได้ กรุณาเปิดหน้านี้ผ่านแอป LINE แล้วลองใหม่อีกครั้ง',
  liffInitFailed: 'ไม่สามารถเชื่อมต่อกับ LINE ได้ กรุณาปิดแล้วเปิดหน้านี้ใหม่อีกครั้ง',
} as const;

const BACKEND_ERROR_MAP: Record<string, string> = {
  'accessToken, studentId, and email are required.': REGISTER_ERROR_MESSAGES.missingFields,
  'Student ID must be a 10-digit number.': REGISTER_ERROR_MESSAGES.invalidStudentId,
  'Email must be a @docchula.com address.': REGISTER_ERROR_MESSAGES.invalidEmail,
  'Invalid LINE access token.': REGISTER_ERROR_MESSAGES.invalidLineToken,
  'Could not retrieve user ID from LINE.': REGISTER_ERROR_MESSAGES.invalidLineToken,
  'Failed to connect to LINE service.': REGISTER_ERROR_MESSAGES.lineUnavailable,
  'Student ID or email is already registered with another LINE account.':
    REGISTER_ERROR_MESSAGES.alreadyRegistered,
  'Too many registration attempts. Please try again later.': REGISTER_ERROR_MESSAGES.tooManyAttempts,
};

/**
 * Convert a failed /api/profile/register response into a Thai message.
 * @param status HTTP status code
 * @param backendError the `error` field from the response body, if any
 */
export function toThaiRegisterError(status: number, backendError?: unknown): string {
  if (typeof backendError === 'string') {
    const mapped = BACKEND_ERROR_MAP[backendError.trim()];
    if (mapped) return mapped;
  }

  // Status-based fallback in case the backend wording changes
  if (status === 409) return REGISTER_ERROR_MESSAGES.alreadyRegistered;
  if (status === 429) return REGISTER_ERROR_MESSAGES.tooManyAttempts;
  if (status >= 500) return REGISTER_ERROR_MESSAGES.serverError;
  if (status >= 400) return REGISTER_ERROR_MESSAGES.badRequest;
  return REGISTER_ERROR_MESSAGES.unknown;
}
