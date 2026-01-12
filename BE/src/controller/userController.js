import userApiService from '../service/userApiService.js';
import bcrypt from "bcryptjs";
import db from '../models/index';
const nodemailer = require('nodemailer');
const { User } = db;

const readFunc = async (req, res) => {
    try {
        if (req.user?.groupId !== 1) {
            return res.status(403).json({ EM: 'Không có quyền truy cập', EC: -1, DT: null });
        }

        if (req.query.page && req.query.limit) {
            let data = await userApiService.getUserWithPaggination(+req.query.page, +req.query.limit);
            return res.status(200).json(data);
        } else {
            let data = await userApiService.getAllUsers();
            return res.status(200).json(data);
        }
    } catch (error) {
        console.log(">>> readFunc error:", error);
        return res.status(500).json({ EM: 'Lỗi máy chủ', EC: -1, DT: null });
    }
};

const createFunc = async (req, res) => {
    try {
        if (req.user?.groupId !== 1) {
            return res.status(403).json({
                EM: 'Không có quyền truy cập',
                EC: -1,
                DT: null
            });
        }

        const data = await userApiService.createNewUser(req.body);
        return res.status(200).json(data);
    } catch (error) {
        console.log(">>> createFunc error:", error);
        return res.status(500).json({
            EM: 'Lỗi máy chủ',
            EC: -1,
            DT: null
        });
    }
};

const updateFunc = async (req, res) => {
    console.log("🔔 Gọi tới updateFunc");
    try {
        if (req.user?.groupId !== 1) {
            return res.status(403).json({
                EM: 'Không có quyền truy cập',
                EC: -1,
                DT: null
            });
        }

        const data = await userApiService.updateUser(req.body);
        return res.status(200).json(data);
    } catch (error) {
        console.log(">>> updateFunc error:", error);
        return res.status(500).json({
            EM: 'Lỗi máy chủ',
            EC: -1,
            DT: null
        });
    }
};




const deleteFunc = async (req, res) => {
    try {
        if (req.user?.groupId !== 1) {
            return res.status(403).json({ EM: 'Không có quyền truy cập', EC: -1, DT: null });
        }

        let data = await userApiService.deleteUser(req.body.id);
        return res.status(200).json(data);
    } catch (error) {
        console.log(">>> deleteFunc error:", error);
        return res.status(500).json({ EM: 'Lỗi máy chủ', EC: -1, DT: null });
    }
};


const getUserProfile = async (req, res) => {
    try {
        const requestedId = parseInt(req.params.id, 10);
        const currentUserId = req.user?.id;
        const currentUserGroupId = req.user?.groupId;

        // Nếu không phải admin (groupId !== 1) và không phải chính mình
        if (currentUserGroupId !== 1 && requestedId !== currentUserId) {
            return res.status(403).json({
                EM: 'Bạn không có quyền truy cập hồ sơ người dùng này.',
                EC: 1,
                DT: null,
            });
        }

        const data = await userApiService.getUserProfileById(requestedId);
        return res.status(200).json({
            EM: data.EM,
            EC: data.EC,
            DT: data.DT
        });
    } catch (error) {
        console.log(">>> check error: ", error);
        return res.status(500).json({
            EM: 'error from server',
            EC: -1,
            DT: '',
        });
    }
};

const handleChangePassword = async (req, res) => {
    const userId = parseInt(req.params.id);
    const { currentPassword, newPassword } = req.body;

    if (req.user.id !== userId) {
        return res.status(403).json({ EC: 1, EM: 'Không có quyền đổi mật khẩu người khác', DT: null });
    }

    try {
        const user = await db.User.findByPk(userId);
        if (!user) {
            return res.status(404).json({ EC: 1, EM: 'Người dùng không tồn tại', DT: null });
        }

        const isMatch = await bcrypt.compare(currentPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({ EC: 1, EM: 'Mật khẩu hiện tại không đúng', DT: null });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        user.password = hashedPassword;
        await user.save();

        return res.status(200).json({ EC: 0, EM: 'Đổi mật khẩu thành công', DT: null });
    } catch (error) {
        console.error('Lỗi khi đổi mật khẩu:', error);
        return res.status(500).json({ EC: -1, EM: 'Lỗi server khi đổi mật khẩu', DT: null });
    }
};

const updateProfile = async (req, res) => {
    const { id, username, email } = req.body;

    if (!id || !username || !email) {
        return res.status(400).json({
            EC: 1,
            EM: "Thiếu thông tin đầu vào",
            DT: null
        });
    }

    try {
        const user = await db.User.findOne({ where: { id } });
        if (!user) {
            return res.status(404).json({ EC: 1, EM: "Người dùng không tồn tại", DT: null });
        }

        // Kiểm tra email đã tồn tại cho người dùng khác chưa
        const existingEmail = await db.User.findOne({ where: { email, id: { [db.Sequelize.Op.ne]: id } } });
        if (existingEmail) {
            return res.status(409).json({ EC: 1, EM: "Email đã được sử dụng", DT: null });
        }

        user.username = username;
        user.email = email;
        await user.save();

        return res.status(200).json({ EC: 0, EM: "Cập nhật hồ sơ thành công", DT: null });
    } catch (error) {
        console.error("Lỗi updateProfile:", error);
        return res.status(500).json({ EC: -1, EM: "Lỗi server", DT: null });
    }
};

const getLikedPostsByUser = async (req, res) => {
    const userId = req.params.id;

    try {
        const likedPosts = await db.Post.findAll({
            attributes: ["id", "title", "description"],
            include: [
                {
                    model: db.User,
                    as: 'likedUsers',
                    where: { id: userId },
                    attributes: [], // Không cần trả thông tin user
                    through: { attributes: [] }
                },
                {
                    model: db.User,
                    as: 'author',
                    attributes: ['username']
                }
            ]
        });

        return res.status(200).json({
            EC: 0,
            EM: 'Lấy danh sách bài đã thích thành công',
            DT: likedPosts
        });
    } catch (err) {
        console.error("Lỗi khi lấy danh sách bài đã thích:", err);
        return res.status(500).json({
            EC: -1,
            EM: 'Lỗi từ server',
            DT: []
        });
    }
};

const forgotPassword = async (req, res) => {
    const { email } = req.body;

    try {
        const user = await User.findOne({ where: { email } });
        if (!user) {
            return res.status(200).json({ EC: 0, EM: "Nếu email tồn tại, mật khẩu mới đã được gửi." });
        }

        const newPassword = Math.random().toString(36).slice(-8); // random 8 ký tự
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        user.password = hashedPassword;
        await user.save();

        // Cấu hình email
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        await transporter.sendMail({
            from: `"Hệ thống đọc báo" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: "Mật khẩu mới của bạn",
            text: `Mật khẩu mới của bạn là: ${newPassword}\nVui lòng đăng nhập và đổi lại mật khẩu.`,
        });

        return res.status(200).json({ EC: 0, EM: "Mật khẩu mới đã được gửi đến email." });
    } catch (err) {
        console.error("Lỗi xử lý quên mật khẩu:", err);
        return res.status(500).json({ EC: -1, EM: "Có lỗi xảy ra." });
    }
};


module.exports = {
    readFunc, createFunc, updateFunc, deleteFunc, getUserProfile, handleChangePassword,
    updateProfile, getLikedPostsByUser, forgotPassword
};