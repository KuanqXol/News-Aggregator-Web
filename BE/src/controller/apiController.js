const { json } = require("body-parser");
const loginRegisterService = require("../service/loginRegisterService");
import postService from '../service/postService.js';
const axios = require('axios');

import db from '../models/index';
import { Op } from 'sequelize';
import { sequelize } from '../models';

import upload from '../upload';
const { Post, User } = db;


const testApi = (req, res) => {
    return res.status(200).json({
        message: "Hello world",
        data: 'test api'
    });
}

const handlePost = async (req, res) => {
    try {
        const userId = req.query.userId;
        const data = await postService.getPostList(userId);
        return res.status(200).json({
            EM: data.EM,
            EC: data.EC,
            DT: data.DT,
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



const handleRegister = async (req, res) => {
    try {
        const { email, password, username, captchaToken } = req.body;

        // Kiểm tra thiếu thông tin
        if (!email || !password || !username || !captchaToken) {
            return res.status(200).json({
                EM: "Thiếu thông tin đăng ký hoặc CAPTCHA",
                EC: 1,
                DT: '',
            });
        }

        // Gửi yêu cầu xác thực CAPTCHA tới Google
        const captchaVerify = await axios.post('https://www.google.com/recaptcha/api/siteverify', null, {
            params: {
                secret: process.env.RECAPTCHA_SECRET_KEY,
                response: captchaToken
            }
        });

        if (!captchaVerify.data.success) {
            return res.status(400).json({
                EM: "Xác thực CAPTCHA thất bại",
                EC: -1,
                DT: ''
            });
        }

        // Tiếp tục gọi service để tạo user
        let data = await loginRegisterService.registerNewUser({ email, password, username });

        return res.status(200).json({
            EM: data.EM,
            EC: data.EC,
            DT: '',
        });

    } catch (e) {
        console.log("Lỗi ở đăng ký:", e);
        return res.status(500).json({
            EM: "Lỗi từ server",
            EC: '-1',
            DT: '',
        });
    }
};

const handleLogin = async (req, res) => {
    try {

        let data = await loginRegisterService.handleUserLogin(req.body);
        return res.status(200).json({
            EM: data.EM, //error message
            EC: data.EC, //error code
            DT: data.DT, //data
        });
    } catch (e) {
        console.log(">>> check error: ", e);
        return res.status(500).json({
            EM: "error from server", //error message
            EC: '-1', //error code
            DT: '', //data
        });
    }

}

const handleCreateNewPost = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                EM: 'Vui lòng tải lên một ảnh!',
                EC: -1,
                DT: ''
            });
        }

        console.log('File Image:', req.file);
        console.log('Request Body:', req.body);

        // ✅ Thêm authorId và categoryId
        const { title, description, content, authorId, categoryId } = req.body;
        const image = `/image/${req.file.filename}`;

        // ✅ Lưu tất cả dữ liệu vào database
        let data = await postService.createNewPost({
            title,
            description,
            content,
            image,
            authorId,
            categoryId
        });

        return res.status(200).json({
            EM: data.EM,
            EC: data.EC,
            DT: ''
        });
    } catch (error) {
        console.log('Error:', error);
        return res.status(500).json({
            EM: 'Error from server',
            EC: -1,
            DT: ''
        });
    }
};


// Controller
const handleGetPostDetail = async (req, res) => {
    try {
        const { id } = req.params;  // Lấy id từ URL (ví dụ: /post/1)

        // Truyền id vào service
        let data = await postService.get_PostList(id);

        return res.status(200).json({
            EM: data.EM,
            EC: data.EC,
            DT: data.DT,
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

const getAllCategories = async (req, res) => {
    try {
        const categories = await db.Category.findAll({
            attributes: ['id', 'name']
        });
        return res.status(200).json({
            EC: 0,
            EM: 'OK',
            DT: categories
        });
    } catch (error) {
        console.log('>>> Error in getAllCategories:', error); // 👈 thêm log để debug
        return res.status(500).json({ EC: -1, EM: 'Lỗi từ server', DT: [] });
    }
};

// Gọi từ /my-posts?groupId=2&userId=5
const handleMyPosts = async (req, res) => {
    const groupId = req.query.groupId;
    const userId = req.user?.id;

    if (!userId) {
        return res.status(403).json({ EM: 'Không xác thực được người dùng', EC: 1, DT: null });
    }

    try {
        let condition = {};

        if (parseInt(groupId) === 2) {
            condition.authorId = userId;
        }

        const posts = await db.Post.findAll({
            where: condition,
            include: [{
                model: db.User,
                as: 'author',
                attributes: ['username']
            }]
        });

        return res.status(200).json({ EC: 0, EM: 'OK', DT: posts });
    } catch (err) {
        console.error("Lỗi trong handleMyPosts:", err);
        return res.status(500).json({ EC: -1, EM: 'Lỗi từ server', DT: [] });
    }
};


const handleUpdatePost = async (req, res) => {
    const { id } = req.params;
    const { title, description, content } = req.body;

    try {
        const post = await db.Post.findByPk(id);
        if (!post) {
            return res.status(404).json({ EC: 1, EM: 'Bài viết không tồn tại', DT: '' });
        }

        post.title = title;
        post.description = description;
        post.content = content;

        // Nếu có ảnh mới được upload
        if (req.file) {
            post.image = `/image/${req.file.filename}`;
        }

        await post.save();
        return res.status(200).json({ EC: 0, EM: 'Cập nhật thành công', DT: post });
    } catch (error) {
        console.error("Lỗi trong handleUpdatePost:", error);
        return res.status(500).json({ EC: -1, EM: 'Lỗi server', DT: '' });
    }
};


const handleDeletePost = async (req, res) => {
    const { id } = req.params;
    try {
        const post = await db.Post.findByPk(id);
        if (!post) {
            return res.status(404).json({ EC: 1, EM: 'Bài viết không tồn tại', DT: '' });
        }
        await post.destroy();
        return res.status(200).json({ EC: 0, EM: 'Xoá thành công', DT: '' });
    } catch (err) {
        return res.status(500).json({ EC: -1, EM: 'Lỗi server', DT: '' });
    }
};

const handleLikePost = async (req, res) => {
    const { userId, postId } = req.body;

    try {
        const post = await Post.findByPk(postId);
        const user = await User.findByPk(userId);

        if (!post || !user) {
            return res.status(404).json({ EM: 'User hoặc Post không tồn tại', EC: 1, DT: [] });
        }

        await post.addLikedUsers(user);
        return res.status(200).json({ EM: 'Đã thích bài viết', EC: 0, DT: [] });
    } catch (error) {
        console.error('Lỗi trong handleLikePost:', error);
        return res.status(500).json({ EM: 'Lỗi server', EC: 1, DT: [] });
    }
};


const handleUnlikePost = async (req, res) => {
    const { userId, postId } = req.body;

    try {
        const post = await Post.findByPk(postId);
        const user = await User.findByPk(userId);

        if (!post || !user) {
            return res.status(404).json({ EM: 'User hoặc Post không tồn tại', EC: 1, DT: [] });
        }

        await post.removeLikedUsers(user);
        return res.status(200).json({ EM: 'Đã bỏ thích bài viết', EC: 0, DT: [] });
    } catch (error) {
        console.error('Lỗi trong handleUnlikePost:', error);
        return res.status(500).json({ EM: 'Lỗi server', EC: 1, DT: [] });
    }
};

const handleSearchPosts = async (req, res) => {
    try {
        const query = req.query.q;

        if (!query) {
            return res.status(400).json({ message: 'Missing search query parameter.' });
        }

        const posts = await Post.findAll({
            where: {
                title: {
                    [Op.like]: `%${query}%`
                }
            }
        });

        res.status(200).json(posts);
    } catch (error) {
        console.error('Error searching posts:', error);
        res.status(500).json({ message: 'Internal server error.' });
    }
};





module.exports = {
    testApi, handleRegister, handleLogin, handlePost, handleCreateNewPost, handleGetPostDetail,
    getAllCategories, handleMyPosts, handleUpdatePost, handleDeletePost, handleLikePost, handleUnlikePost,
    handleSearchPosts
};