import React, { useState, useEffect } from 'react';
import './Register.scss';
import { Link, useHistory } from 'react-router-dom';
import { toast } from 'react-toastify';
import { registerNewUser } from '../../services/userServices';
import ReCAPTCHA from 'react-google-recaptcha';

const Register = () => {
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [rePassword, setRePassword] = useState('');
    const [captchaToken, setCaptchaToken] = useState('');
    const history = useHistory();

    useEffect(() => {
        let session = sessionStorage.getItem('account');
        if (session) {
            history.push('/');
            window.location.reload();
        }
    }, []);

    const isValidInputs = () => {
        if (!username) return toast.error("Vui lòng nhập tên hiển thị!");
        if (!email) return toast.error("Vui lòng nhập email!");
        if (!/\S+@\S+\.\S+/.test(email)) return toast.error("Email không hợp lệ!");
        if (!password) return toast.error("Vui lòng nhập mật khẩu!");
        if (password !== rePassword) return toast.error("Mật khẩu không khớp!");
        if (!captchaToken) return toast.error("Vui lòng xác nhận CAPTCHA!");
        return true;
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        if (!isValidInputs()) return;

        try {
            const res = await registerNewUser(email, username, password, captchaToken);
            const serverData = res.data;
            if (+serverData.EC === 0) {
                toast.success(serverData.EM);
                history.push('/Login');
            } else {
                toast.error(serverData.EM);
            }
        } catch (error) {
            toast.error("Đăng ký thất bại!");
        }
    };

    return (
        <div className='login-container'>
            <h1>Đăng ký</h1>
            <form className='login-form' onSubmit={handleRegister}>
                <div className='form-group'>
                    <label htmlFor='username'>Tên hiển thị</label>
                    <input type='text' id='username' value={username} onChange={e => setUsername(e.target.value)} />
                </div>
                <div className='form-group'>
                    <label htmlFor='email'>Email</label>
                    <input type='text' id='email' value={email} onChange={e => setEmail(e.target.value)} />
                </div>
                <div className='form-group'>
                    <label htmlFor='password'>Mật khẩu</label>
                    <input type='password' id='password' value={password} onChange={e => setPassword(e.target.value)} />
                </div>
                <div className='form-group'>
                    <label htmlFor='rePassword'>Nhập lại mật khẩu</label>
                    <input type='password' id='rePassword' value={rePassword} onChange={e => setRePassword(e.target.value)} />
                </div>

                <div style={{ margin: '15px auto' }}>
                    <ReCAPTCHA
                        sitekey={process.env.REACT_APP_RECAPTCHA_SITE_KEY}
                        onChange={(token) => setCaptchaToken(token)}
                    />
                </div>

                <button type='submit' className='btn btn-primary'>Đăng ký</button>
            </form>
            <p>Bạn đã có tài khoản? <Link to='/Login'>Đăng nhập ngay</Link></p>
            <p><Link to='/'>Quay lại trang chủ</Link></p>
        </div>
    );
};

export default Register;
