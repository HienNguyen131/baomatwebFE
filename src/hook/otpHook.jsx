// src/hooks/useOtp.js
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { activeAccount, sendOtp as apiSendOtp, verifyOtp as apiVerifyOtp } from '../services/AppService';

export default function useOtp(onSuccessPath) {
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const username = localStorage.getItem('username');
  const accstatus = localStorage.getItem('accStatus');

  // countdown
  useEffect(() => {
    if (timeLeft <= 0) return;
    const t = setTimeout(() => setTimeLeft(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft]);

  // Gửi OTP
  const sendCode = async (rawEmail) => {
    const email = (rawEmail || localStorage.getItem('email') || '').trim();
    if (!email || !email.includes('@')) {
      toast.error('Email không hợp lệ.');
      return;
    }
    if (timeLeft > 0) {
      toast.info(`Vui lòng chờ ${timeLeft}s để gửi lại OTP.`);
      return;
    }
    setLoading(true);
    try {
      // đảm bảo gửi dạng { email }
      const { status, message } = await apiSendOtp({ email });
      if (status) {
        toast.success(message || 'Đã gửi OTP tới email của bạn.');
        setTimeLeft(60); // hoặc lấy từ server nếu có
      } else {
        toast.error(message || 'Gửi OTP thất bại.');
      }
    } catch (err) {
      console.error('sendOtp error', err);
      toast.error('Không thể gửi OTP. Thử lại sau.');
    } finally {
      setLoading(false);
    }
  };

  // Xác thực OTP
  const verifyCode = async (rawEmail, rawOtp) => {
    const email = (rawEmail || localStorage.getItem('email') || '').trim();
    const otp = String(rawOtp || '').trim();

    const isOtpValid = /^\d{6}$/.test(otp);
    if (!isOtpValid) {
      toast.error('Mã OTP không hợp lệ. Vui lòng nhập lại (6 chữ số).');
      return;
    }

    setLoading(true);
    try {
      // đảm bảo gửi dạng { email, otp }
      const { status, message } = await apiVerifyOtp({ email, otp });
      if (status) {
        toast.success(message || 'Xác thực OTP thành công.');
        // chỉ xoá email sau khi verify thành công
        localStorage.removeItem('email');

        if (username && accstatus === 'INACTIVE') {
          try {
            if (!username) {
              toast.error('Thiếu username để kích hoạt.');
              return;
            }
            console.log('[ACTIVE] username FE =', username);
            const res = await activeAccount(username);
            if (res?.status === true) {
              toast.success(res.message || 'Kích hoạt tài khoản thành công.');
              localStorage.removeItem('username');
              localStorage.removeItem('accStatus');
            } else {
              toast.error(res?.message || 'Kích hoạt tài khoản thất bại.');
            }

          } catch (err) {
            console.error('activeAccount error', err);
            toast.error('Kích hoạt tài khoản thất bại.');
          }
        }

        navigate(onSuccessPath);
      } else {
        toast.error(message || 'Xác thực thất bại.');
      }
    } catch (err) {
      console.error('verifyOtp error', err);
      toast.error('Xác thực thất bại.');
    } finally {
      setLoading(false);
    }
  };

  return { timeLeft, loading, sendCode, verifyCode };
}
