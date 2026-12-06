export function generateOTP() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function otpExpiry(minutes = 5) {
  return new Date(Date.now() + minutes * 60 * 1000);
}
