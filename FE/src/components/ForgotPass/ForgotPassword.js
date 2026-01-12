import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { useHistory } from 'react-router-dom';
import axios from 'axios';
import './ForgotPassword.scss'

const ForgotPassword = () => {
    const [email, setEmail] = useState('');
    const history = useHistory();

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!email) {
            toast.error("Vui lòng nhập email!");
            return;
        }

        try {
            const res = await axios.post('http://localhost:2207/api/v1/user/forgot-password', { email });
            if (res.data?.EC === 0) {
                toast.success("Đã gửi email đặt lại mật khẩu nếu email tồn tại.");
                history.push('/login');
            } else {
                toast.error(res.data?.EM || "Lỗi gửi yêu cầu.");
            }
        } catch (err) {
            console.error(err);
            toast.error("Lỗi kết nối đến máy chủ.");
        }
    };

    return (
        <div className="forgot-password-container">
            <h2>Quên mật khẩu</h2>
            <form onSubmit={handleSubmit}>
                <label>Email:</label>
                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <button type="submit">Gửi yêu cầu</button>
            </form>
            <p><a href="/login">Quay lại đăng nhập</a></p>
        </div>
    );
};

export default ForgotPassword;
