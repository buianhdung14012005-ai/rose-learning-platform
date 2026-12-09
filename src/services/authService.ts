import {
  GoogleAuthProvider,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  signInWithPopup,
  signOut as firebaseSignOut,
  type ConfirmationResult,
  type User,
} from 'firebase/auth';
import { firebaseAuth, isFirebaseConfigured } from './firebase';

let recaptchaVerifier: RecaptchaVerifier | null = null;
let pendingConfirmation: ConfirmationResult | null = null;

export function mapAuthErrorToVi(error: unknown): string {
  const code = (error as { code?: string })?.code || '';
  switch (code) {
    case 'auth/popup-closed-by-user':
      return 'Cửa sổ đăng nhập Google đã đóng trước khi hoàn tất. Vui lòng thử lại.';
    case 'auth/popup-blocked':
      return 'Trình duyệt đang chặn cửa sổ bật lên (popup). Hãy cho phép popup và thử lại.';
    case 'auth/account-exists-with-different-credential':
      return 'Tài khoản này đã tồn tại với phương thức đăng nhập khác. ROSE không tự động gộp hai tài khoản khi chưa xác minh.';
    case 'auth/invalid-phone-number':
      return 'Số điện thoại chưa đúng định dạng. Vui lòng kiểm tra mã quốc gia và chữ số.';
    case 'auth/missing-phone-number':
      return 'Vui lòng nhập số điện thoại.';
    case 'auth/quota-exceeded':
      return 'Hệ thống gửi SMS OTP của dự án Firebase tạm vượt hạn mức. Vui lòng thử lại sau.';
    case 'auth/too-many-requests':
      return 'Bạn đã yêu cầu gửi mã OTP quá nhiều lần trong thời gian ngắn. Vui lòng chờ một lát rồi thử lại.';
    case 'auth/invalid-verification-code':
      return 'Mã OTP không chính xác. Vui lòng kiểm tra lại tin nhắn SMS.';
    case 'auth/code-expired':
      return 'Mã OTP đã hết hạn. Vui lòng bấm “Gửi lại mã OTP”.';
    case 'auth/captcha-check-failed':
      return 'Xác minh reCAPTCHA chưa thành công. Vui lòng tải lại và thử lại.';
    case 'auth/unauthorized-domain':
      return 'Tên miền hiện tại chưa được thêm vào Authorized Domains trong Firebase Authentication.';
    case 'auth/network-request-failed':
      return 'Không thể kết nối mạng để xác thực. Vui lòng kiểm tra Internet.';
    default:
      return (
        (error as { message?: string })?.message ||
        'Không thể xác thực tài khoản lúc này. Vui lòng thử lại.'
      );
  }
}

export async function signInWithGoogleReal(): Promise<User> {
  if (!isFirebaseConfigured() || !firebaseAuth) {
    throw new Error(
      'Chưa cấu hình Firebase trong biến môi trường (.env). Vui lòng xem hướng dẫn thiết lập Firebase.',
    );
  }
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  const result = await signInWithPopup(firebaseAuth, provider);
  return result.user;
}

export function clearRecaptcha(): void {
  if (recaptchaVerifier) {
    try {
      recaptchaVerifier.clear();
    } catch {
      // ignore cleanup error
    }
    recaptchaVerifier = null;
  }
}

export async function sendPhoneOtpReal(
  fullE164Phone: string,
  recaptchaContainerId: string,
): Promise<void> {
  if (!isFirebaseConfigured() || !firebaseAuth) {
    throw new Error(
      'Chưa cấu hình Firebase trong biến môi trường (.env). Không thể gửi mã OTP thật.',
    );
  }

  clearRecaptcha();

  recaptchaVerifier = new RecaptchaVerifier(firebaseAuth, recaptchaContainerId, {
    size: 'normal',
  });

  await recaptchaVerifier.render();
  pendingConfirmation = await signInWithPhoneNumber(
    firebaseAuth,
    fullE164Phone,
    recaptchaVerifier,
  );
}

export async function verifyPhoneOtpReal(otpCode: string): Promise<User> {
  if (!pendingConfirmation) {
    throw new Error('Phiên xác thực OTP chưa được khởi tạo hoặc đã hết hạn. Vui lòng gửi lại mã.');
  }
  const credential = await pendingConfirmation.confirm(otpCode.trim());
  pendingConfirmation = null;
  clearRecaptcha();
  return credential.user;
}

export async function signOutReal(): Promise<void> {
  clearRecaptcha();
  pendingConfirmation = null;
  if (firebaseAuth) {
    await firebaseSignOut(firebaseAuth);
  }
}

export function normalizePhoneToE164(countryCode: string, rawPhone: string): string {
  const digits = rawPhone.replace(/[^\d]/g, '');
  const trimmedLeadingZero = digits.startsWith('0') ? digits.slice(1) : digits;
  return `${countryCode}${trimmedLeadingZero}`;
}
