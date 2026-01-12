import React, { useState, useEffect } from 'react';
import { Button, Form } from 'react-bootstrap';
import ModalPost from './ModalPost';
import ModalEditPost from './ModalEditPost';
import axios from 'axios';
import './Projects.scss'

const Projects = () => {
    const [showModal, setShowModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editData, setEditData] = useState(null);
    const [posts, setPosts] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [filterAuthor, setFilterAuthor] = useState('Tất cả');

    const postsPerPage = 10;
    const account = JSON.parse(sessionStorage.getItem('account'));
    const token = account?.token;
    const groupId = account?.user?.groupId;
    const userId = account?.user?.id;

    const handleClose = () => setShowModal(false);
    const handleShow = () => setShowModal(true);
    const handleEditClick = (post) => {
        setEditData(post);
        setShowEditModal(true);
    };
    const handleEditClose = () => {
        setShowEditModal(false);
        setEditData(null);
    };

    const refreshPosts = async () => {
        try {
            if (!token) return;

            const res = await axios.get('http://localhost:2207/api/v1/my-posts', {
                headers: { Authorization: `Bearer ${token}` },
                params: { groupId, userId }
            });

            if (res.data?.EC === 0) {
                setPosts(res.data.DT);
                setCurrentPage(1);
            }
        } catch (err) {
            console.error('Lỗi lấy danh sách bài viết:', err);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Bạn có chắc chắn muốn xoá bài viết này?")) {
            try {
                const res = await axios.delete(`http://localhost:2207/api/v1/posts/${id}`);
                if (res.data?.EC === 0) {
                    alert("Xoá thành công!");
                    refreshPosts();
                } else {
                    alert(res.data.EM || "Xoá thất bại!");
                }
            } catch (err) {
                console.error("Lỗi xoá bài viết:", err);
                alert("Xảy ra lỗi khi xoá.");
            }
        }
    };

    useEffect(() => {
        refreshPosts();
    }, []);

    const authors = Array.from(new Set(posts.map(p => p.author?.username).filter(Boolean)));
    const filteredPosts = filterAuthor === 'Tất cả'
        ? posts
        : posts.filter(p => p.author?.username === filterAuthor);

    const totalPages = Math.ceil(filteredPosts.length / postsPerPage);
    const indexOfLast = currentPage * postsPerPage;
    const currentPosts = filteredPosts.slice(indexOfLast - postsPerPage, indexOfLast);

    return (
        <div className="projects-page container mt-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3>Danh sách bài viết</h3>
                <Button variant="primary" onClick={handleShow}>Tạo bài viết</Button>
            </div>

            {groupId === 1 && (
                <Form.Group className="mb-3 d-flex align-items-center gap-2">
                    <Form.Label className="m-0">Lọc theo tác giả:</Form.Label>
                    <Form.Select style={{ maxWidth: '200px' }} value={filterAuthor} onChange={(e) => setFilterAuthor(e.target.value)}>
                        <option value="Tất cả">Tất cả</option>
                        {authors.map((name, i) => (
                            <option key={i} value={name}>{name}</option>
                        ))}
                    </Form.Select>
                </Form.Group>
            )}

            <table className="table table-striped table-bordered">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>Tiêu đề</th>
                        <th>Mô tả</th>
                        <th>Tác giả</th>
                        <th>Hành động</th>
                    </tr>
                </thead>
                <tbody>
                    {currentPosts.length > 0 ? (
                        currentPosts.map((post, index) => (
                            <tr key={post.id}>
                                <td>{indexOfLast - postsPerPage + index + 1}</td>
                                <td>{post.title}</td>
                                <td>{post.description?.split(' ').slice(0, 15).join(' ') + ' [...]'}</td>
                                <td>{post.author?.username || 'Không rõ'}</td>
                                <td>
                                    <div className="action-buttons">
                                        <button className="btn btn-edit" onClick={() => handleEditClick(post)}>Chỉnh sửa</button>
                                        <button className="btn btn-delete" onClick={() => handleDelete(post.id)}>Xoá</button>
                                    </div>

                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr><td colSpan="5">Không có bài viết</td></tr>
                    )}
                </tbody>
            </table>

            {totalPages > 1 && (
                <div className="d-flex justify-content-center mt-3">
                    {Array.from({ length: totalPages }, (_, i) => (
                        <Button key={i} variant={currentPage === i + 1 ? "primary" : "outline-primary"} className="mx-1" onClick={() => setCurrentPage(i + 1)}>
                            {i + 1}
                        </Button>
                    ))}
                </div>
            )}

            <ModalPost show={showModal} handleClose={handleClose} refreshPosts={refreshPosts} />
            {showEditModal && (
                <ModalEditPost
                    show={showEditModal}
                    handleClose={handleEditClose}
                    postData={editData}
                    refreshPosts={refreshPosts}
                />
            )}
        </div>
    );
};

export default Projects;
