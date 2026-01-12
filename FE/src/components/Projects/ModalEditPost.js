import React, { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import { toast } from 'react-toastify';
import axios from 'axios';
import './ModalEditPost.scss'

const ModalEditPost = ({ show, handleClose, postData, refreshPosts }) => {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [content, setContent] = useState('');
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState('');

    useEffect(() => {
        if (postData) {
            setTitle(postData.title);
            setDescription(postData.description);
            setContent(postData.content);
            setImagePreview(postData.image);
        }
    }, [postData]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!title || !description || !content) {
            toast.error('Vui lòng điền đầy đủ thông tin');
            return;
        }

        try {
            const formData = new FormData();
            formData.append('title', title);
            formData.append('description', description);
            formData.append('content', content);
            if (image) {
                formData.append('image', image);
            }

            const res = await axios.put(
                `http://localhost:2207/api/v1/posts/${postData.id}`,
                formData,
                {
                    headers: { 'Content-Type': 'multipart/form-data' }
                }
            );

            if (res.data && res.data.EC === 0) {
                toast.success('Cập nhật thành công!');
                refreshPosts();
                handleClose();
            } else {
                toast.error(res.data.EM || 'Có lỗi xảy ra');
            }
        } catch (err) {
            console.error('Lỗi cập nhật:', err);
            toast.error('Lỗi từ server');
        }
    };

    return (
        <Modal show={show} onHide={handleClose}>
            <Modal.Header closeButton>
                <Modal.Title>Chỉnh sửa bài viết</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form onSubmit={handleSubmit}>
                    <Form.Group controlId="formTitle">
                        <Form.Label>Tiêu đề</Form.Label>
                        <Form.Control
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                        />
                    </Form.Group>

                    <Form.Group controlId="formDescription">
                        <Form.Label>Mô tả</Form.Label>
                        <Form.Control
                            type="text"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </Form.Group>

                    <Form.Group controlId="formContent">
                        <Form.Label>Nội dung</Form.Label>
                        <Form.Control
                            as="textarea"
                            rows={4}
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                        />
                    </Form.Group>

                    <Form.Group controlId="formImage">
                        <Form.Label>Ảnh minh hoạ</Form.Label>
                        <Form.Control type="file" accept="image/*" onChange={handleImageChange} />
                        {imagePreview && (
                            <div className="mt-2">
                                <img src={imagePreview} alt="Preview" style={{ width: '100px', height: '100px' }} />
                            </div>
                        )}
                    </Form.Group>

                    <Button variant="primary" type="submit" className="mt-3">
                        Lưu thay đổi
                    </Button>
                </Form>
            </Modal.Body>
        </Modal>
    );
};

export default ModalEditPost;
