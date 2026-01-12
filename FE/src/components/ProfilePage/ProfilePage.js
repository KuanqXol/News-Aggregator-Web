import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { Button } from 'react-bootstrap';
import { toast } from 'react-toastify';
import EditProfileModal from './EditProfileModal';
import ChangePasswordModal from './ChangePasswordModal';

const Profile = () => {
    const { id } = useParams();
    const [userData, setUserData] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [likedPage, setLikedPage] = useState(1);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [showPosts, setShowPosts] = useState(false);
    const [showLikedPosts, setShowLikedPosts] = useState(false);
    const [likedPosts, setLikedPosts] = useState([]);
    const [password, setPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');


    const [editUsername, setEditUsername] = useState('');
    const [editEmail, setEditEmail] = useState('');

    const postsPerPage = 10;
    const account = JSON.parse(sessionStorage.getItem("account"));
    const token = account?.token;
    const isSelf = parseInt(id) === account?.user?.id;

    useEffect(() => {
        axios.get(`http://localhost:2207/api/v1/users/${id}`, {
            headers: { Authorization: `Bearer ${token}` }
        }).then(res => {
            if (res.data.EC === 0) setUserData(res.data.DT);
            else toast.error(res.data.EM);
        }).catch(err => console.error("Lỗi khi lấy thông tin người dùng", err));
    }, [id, token]);

    const fetchLikedPosts = async () => {
        try {
            const res = await axios.get(`http://localhost:2207/api/v1/users/${id}/liked-posts`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (res.data.EC === 0) setLikedPosts(res.data.DT);
            else toast.error(res.data.EM);
        } catch (err) {
            console.error("Lỗi khi lấy bài viết đã thích:", err);
            toast.error("Không thể tải bài viết đã thích.");
        }
    };

    const handleOpenEdit = () => {
        setEditUsername(userData.username);
        setEditEmail(userData.email);
        setShowEditModal(true);
    };

    const handleUpdateProfile = async () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!editUsername || !editEmail) return toast.error("Vui lòng điền đầy đủ thông tin!");
        if (!emailRegex.test(editEmail)) return toast.error("Email không hợp lệ!");

        try {
            const res = await axios.put(`http://localhost:2207/api/v1/user/update`, {
                id: userData.id, username: editUsername, email: editEmail
            }, { headers: { Authorization: `Bearer ${token}` } });

            if (res.data.EC === 0) {
                toast.success('Cập nhật thành công!');
                setUserData(prev => ({ ...prev, username: editUsername, email: editEmail }));
                setShowEditModal(false);
            } else toast.error(res.data.EM);
        } catch (err) {
            console.error("Lỗi cập nhật hồ sơ:", err);
            toast.error("Không thể cập nhật hồ sơ.");
        }
    };

    const handleChangePassword = async (password, newPassword, confirmPassword) => {
        if (!password || !newPassword || !confirmPassword) return toast.error("Vui lòng điền đầy đủ các trường.");
        if (newPassword !== confirmPassword) return toast.error("Mật khẩu mới không khớp.");

        try {
            const res = await axios.put(`http://localhost:2207/api/v1/users/${id}/change-password`, {
                currentPassword: password, newPassword
            }, { headers: { Authorization: `Bearer ${token}` } });

            if (res.data.EC === 0) {
                toast.success("Đổi mật khẩu thành công!");
                setShowPasswordModal(false);
            } else toast.error(res.data.EM);
        } catch (err) {
            console.error("Lỗi đổi mật khẩu:", err);
            toast.error("Đổi mật khẩu thất bại!");
        }
    };

    if (!userData) return <p>Đang tải...</p>;

    const indexOfLastPost = currentPage * postsPerPage;
    const currentPosts = userData.posts.slice(indexOfLastPost - postsPerPage, indexOfLastPost);
    const totalPages = Math.ceil(userData.posts.length / postsPerPage);

    const likedIndexOfLast = likedPage * postsPerPage;
    const currentLiked = likedPosts.slice(likedIndexOfLast - postsPerPage, likedIndexOfLast);
    const likedTotalPages = Math.ceil(likedPosts.length / postsPerPage);

    return (
        <div className="profile-container container mt-4">
            <h1 className="profile-title">Hồ sơ của {userData.username}</h1>
            <p className="profile-email">Email: {userData.email}</p>
            <p className="profile-group">Nhóm người dùng: {userData.groupId}</p>

            {isSelf && (
                <div className="profile-actions mb-3">
                    <Button variant="info" className="ms-2" onClick={handleOpenEdit}>Chỉnh sửa hồ sơ</Button>
                    <Button variant="warning" className="ms-2" onClick={() => setShowPasswordModal(true)}>Đổi mật khẩu</Button>
                    <Button variant="success" className="ms-2" onClick={() => setShowPosts(prev => !prev)}>
                        {showPosts ? 'Ẩn danh sách bài viết' : 'Danh sách những bài đã viết'}
                    </Button>
                    <Button variant="primary" className="ms-2" onClick={() => {
                        if (!showLikedPosts) fetchLikedPosts();
                        setShowLikedPosts(prev => !prev);
                    }}>
                        {showLikedPosts ? 'Ẩn bài đã thích' : 'Danh sách bài đã thích'}
                    </Button>
                </div>
            )}

            <EditProfileModal
                show={showEditModal}
                handleClose={() => setShowEditModal(false)}
                username={editUsername}
                email={editEmail}
                setUsername={setEditUsername}
                setEmail={setEditEmail}
                handleUpdate={handleUpdateProfile}
            />

            <ChangePasswordModal
                show={showPasswordModal}
                onHide={() => setShowPasswordModal(false)}
                password={password}
                newPassword={newPassword}
                confirmPassword={confirmPassword}
                setPassword={setPassword}
                setNewPassword={setNewPassword}
                setConfirmPassword={setConfirmPassword}
                onSave={() => handleChangePassword(password, newPassword, confirmPassword)}
            />


            {showPosts && (
                <div className="profile-section">
                    <h3 className="profile-subtitle">Bài viết đã đăng</h3>
                    {currentPosts.length > 0 ? (
                        <>
                            <ul className="profile-post-list list-group">
                                {currentPosts.map((post, index) => (
                                    <li key={index} className="list-group-item">
                                        <h5>{post.title}</h5>
                                        <p>{post.description}</p>
                                        <small>Thể loại: {post.category?.name || 'Không rõ'} | Ngày đăng: {new Date(post.createdAt).toLocaleDateString()}</small>
                                    </li>
                                ))}
                            </ul>
                            <div className="profile-pagination pagination mt-3">
                                {Array.from({ length: totalPages }, (_, i) => (
                                    <button
                                        key={i}
                                        className={`btn btn-sm me-2 ${currentPage === i + 1 ? 'btn-primary' : 'btn-outline-primary'}`}
                                        onClick={() => setCurrentPage(i + 1)}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>
                        </>
                    ) : (
                        <p>Không có bài viết nào.</p>
                    )}
                </div>
            )}

            {showLikedPosts && (
                <div className="profile-section">
                    <h3 className="profile-subtitle">Bài viết đã thích</h3>
                    {currentLiked.length > 0 ? (
                        <>
                            <ul className="profile-liked-list list-group">
                                {currentLiked.map((post, index) => (
                                    <li key={index} className="list-group-item">
                                        <h5>{post.title}</h5>
                                        <p>{post.description}</p>
                                        <small>Tác giả: {post.author?.username || 'Không rõ'}</small>
                                    </li>
                                ))}
                            </ul>
                            <div className="profile-pagination pagination mt-3">
                                {Array.from({ length: likedTotalPages }, (_, i) => (
                                    <button
                                        key={i}
                                        className={`btn btn-sm me-2 ${likedPage === i + 1 ? 'btn-primary' : 'btn-outline-primary'}`}
                                        onClick={() => setLikedPage(i + 1)}
                                    >
                                        {i + 1}
                                    </button>
                                ))}
                            </div>
                        </>
                    ) : (
                        <p>Không có bài viết nào đã thích.</p>
                    )}
                </div>
            )}
        </div>
    );
};

export default Profile;
