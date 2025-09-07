// src/services/AppService.js
import axios from "axios";
import { API_ROOT } from "../config.js"; // ví dụ: "http://localhost:9000/api"

// Gửi OTP
export async function sendOtp({ email }) {
    const { data } = await axios.post(
        `${API_ROOT}/auth/sendotp`,
        { email },
        { headers: { "Content-Type": "application/json" } }
    );
    return data;
}

// Xác thực OTP
export async function verifyOtp({ email, otp }) {
    const { data } = await axios.post(
        `${API_ROOT}/auth/verifyotp`,     // ← dùng backticks, KHÔNG dùng '...'
        { email, inputOtp: otp },         // ← BE cần key "inputOtp"
        { headers: { "Content-Type": "application/json" } }
    );
    return data;
}

// Kích hoạt tài khoản
export async function activeAccount(username) {
    const { data } = await axios.post(
        `${API_ROOT}/auth/active-account`,
        { username },                     // ← gửi object, KHÔNG stringify
        { headers: { "Content-Type": "application/json" } }
    );
    return data;                        // { status, message }
}
