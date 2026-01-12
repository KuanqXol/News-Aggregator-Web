import React, { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import { toast } from 'react-toastify';
import axios from 'axios';
import { registerNewPost } from '../../services/userServices';

const ModalPost = ({ show, handleClose, refreshPosts }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [content, setContent] = useState('');
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState('');
    const [categories, setCategories] = useState([]);
    const [categoryId, setCategoryId] = useState('');

    const account = JSON.parse(sessionStorage.getItem('account'));
    const username = account?.user?.username || 'Unknown';
    const authorId = account?.user?.id;

    useEffect(() => {
        if (show) {
            const fetchCategories = async () => {
                try {
                    const res = await axios.get('http://localhost:2207/api/v1/categories');
                    if (res.data && res.data.EC === 0) {
                        setCategories(res.data.DT);
                    }
                } catch (err) {
                    toast.error('Không thể lấy danh sách thể loại');
                }
            };

            fetchCategories();
        }
    }, [show]);


    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!title || !description || !content || !image || !categoryId) {
            toast.error('Vui lòng điền đầy đủ thông tin!');
            return;
        }

        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);
        formData.append('content', content);
        formData.append('image', image);
        formData.append('authorId', authorId);
        formData.append('categoryId', categoryId);

        const response = await registerNewPost(formData);
        const serverData = response.data;
        if (+serverData.EC === 0) {
            toast.success(serverData.EM);
            handleClose();
            refreshPosts();
        } else {
            toast.error(serverData.EM);
        }
    };

    return (
        <Modal show={show} onHide={handleClose}>
            <Modal.Header closeButton>
                <Modal.Title>Thêm Bài Viết Mới</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form onSubmit={handleSubmit}>
                    <Form.Group controlId="formAuthor">
                        <Form.Label>Người đăng bài</Form.Label>
                        <Form.Control type="text" value={username} disabled />
                    </Form.Group>

                    <Form.Group controlId="formTitle">
                        <Form.Label>Tiêu đề</Form.Label>
                        <Form.Control
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Nhập tiêu đề"
                        />
                    </Form.Group>

                    <Form.Group controlId="formDescription">
                        <Form.Label>Mô tả</Form.Label>
                        <Form.Control
                            type="text"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Nhập mô tả"
                        />
                    </Form.Group>

                    <Form.Group controlId="formContent">
                        <Form.Label>Nội dung</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={3}
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Nhập nội dung"
                        />
                    </Form.Group>

                    <Form.Group controlId="formCategory">
                        <Form.Label>Thể loại</Form.Label>
                        <Form.Control
                            as="select"
                            value={categoryId}
                            onChange={(e) => setCategoryId(e.target.value)}
                            required
                        >
                            <option value="">-- Chọn thể loại --</option>
                            {categories.map((cat) => (
                                <option key={cat.id} value={cat.id}>
                                    {cat.name}
                                </option>
                            ))}
                        </Form.Control>
                    </Form.Group>

                    <Form.Group controlId="formImage">
                        <Form.Label>Chọn ảnh</Form.Label>
                        <Form.Control type="file" accept="image/*" onChange={handleImageChange} />
                        {imagePreview && (
                            <div className="mt-2">
                                <img src={imagePreview} alt="Preview" style={{ width: '100px', height: '100px' }} />
                            </div>
                        )}
                    </Form.Group>

                    <Button variant="primary" type="submit" className="mt-3">
                        Tạo bài viết
                    </Button>
                </Form>
            </Modal.Body>
        </Modal>
    );
};

export default ModalPost;
