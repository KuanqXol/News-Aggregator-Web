import React, { useEffect, useState } from 'react';
import './Login.scss';
import { toast } from 'react-toastify';
import { loginUser } from '../../services/userServices';
import { useHistory, Link } from 'react-router-dom';
import ReCAPTCHA from 'react-google-recaptcha';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [captchaToken, setCaptchaToken] = useState('');
    const history = useHistory();

    const handleLogin = async (event) => {
        event.preventDefault();

        if (!email) return toast.error("Vui lòng nhập email!");
        if (!password) return toast.error("Vui lòng nhập mật khẩu!");
        if (!captchaToken) return toast.error("Vui lòng xác nhận CAPTCHA!");

        try {
            const response = await loginUser(email, password, captchaToken); // Gửi token nếu BE hỗ trợ

            if (response?.data?.EC === 0) {
                const data = {
                    isAuthenticated: true,
                    token: response.data.data.token,
                    user: response.data.data.user,
                };
                sessionStorage.setItem('account', JSON.stringify(data));
                toast.success(response.data.EM);
                history.push('/');
            } else {
                toast.error(response?.data?.EM || "Đăng nhập thất bại!");
            }

        } catch (error) {
            console.error("Lỗi khi đăng nhập:", error);
            toast.error("Đăng nhập thất bại! Vui lòng kiểm tra lại.");
        }
    };

    useEffect(() => {
        let session = sessionStorage.getItem('account');
        if (session) {
            history.push('/');
            window.location.reload();
        }
    }, []);

    return (
        <div className='login-container'>
            <h1>Đăng nhập</h1>
            <form className='login-form' onSubmit={handleLogin}>
                <div className='form-group'>
                    <label htmlFor='email'>Email</label>
                    <input
                        type='text'
                        id='email'
                        name='email'
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                <div className='form-group'>
                    <label htmlFor='password'>Mật khẩu</label>
                    <input
                        type='password'
                        id='password'
                        name='password'
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>

                <div style={{ margin: '15px auto' }}>
                    <ReCAPTCHA
                        sitekey={process.env.REACT_APP_RECAPTCHA_SITE_KEY}
                        onChange={(token) => setCaptchaToken(token)}
                    />
                </div>

                <button type='submit'>Đăng nhập</button>
            </form>

            <p>Bạn chưa có tài khoản? <Link to='/Register'>Đăng ký ngay</Link></p>
            <p><Link to='/forgot-password'>Quên mật khẩu?</Link></p>
            <p><Link to='/'>Quay lại trang chủ</Link></p>
        </div>
    );
};

export default Login;
