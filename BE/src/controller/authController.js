const axios = require('axios'); // Thêm dòng này để gửi request đến Google
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User } = require('../models');
require('dotenv').config();

const login = async (req, res) => {
    try {
        const { email, password, captchaToken } = req.body;

        // ✅ Kiểm tra captchaToken
        if (!captchaToken) {
            return res.status(400).json({ EC: -1, EM: 'Thiếu mã CAPTCHA' });
        }

        // ✅ Xác minh với Google
        const verifyUrl = `https://www.google.com/recaptcha/api/siteverify`;
        const verifyRes = await axios.post(verifyUrl, null, {
            params: {
                secret: process.env.RECAPTCHA_SECRET_KEY,
                response: captchaToken
            }
        });

        if (!verifyRes.data.success) {
            return res.status(403).json({ EC: -1, EM: 'Xác thực CAPTCHA thất bại' });
        }

        // ✅ Tìm người dùng
        const user = await User.findOne({
            where: { email },
            attributes: ['id', 'email', 'password', 'groupId', 'username']
        });

        if (!user) {
            return res.status(400).json({ EC: -1, EM: 'Người dùng không tồn tại' });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(400).json({ EC: -1, EM: 'Mật khẩu không đúng' });
        }

        const token = jwt.sign(
            { id: user.id, email: user.email, groupId: user.groupId, username: user.username },
            process.env.SECRET_KEY,
            { expiresIn: '1h' }
        );

        return res.json({
            EC: 0,
            EM: 'Đăng nhập thành công',
            data: {
                token,
                user: {
                    id: user.id,
                    email: user.email,
                    groupId: user.groupId,
                    username: user.username
                }
            }
        });

    } catch (error) {
        console.error('Lỗi xử lý đăng nhập:', error);
        return res.status(500).json({ EC: -1, EM: 'Lỗi từ server' });
    }
};

module.exports = { login };
