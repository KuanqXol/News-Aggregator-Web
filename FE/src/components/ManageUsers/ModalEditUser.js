import React, { useState, useEffect } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import { updateUser } from '../../services/userServices';
import { toast } from 'react-toastify';

const groupOptions = [
    { id: 1, name: 'Admin' },
    { id: 2, name: 'Người đăng bài' },
    { id: 3, name: 'Người xem' }
];

const ModalEditUser = ({ show, handleClose, dataModal, refreshUsers }) => {
    const [email, setEmail] = useState('');
    const [username, setUsername] = useState('');
    const [groupId, setGroupId] = useState('');

    useEffect(() => {
        if (dataModal) {
            setEmail(dataModal.email || '');
            setUsername(dataModal.username || '');
            setGroupId(dataModal.groupId?.toString() || '');
        }
    }, [dataModal]);

    const handleSubmit = async () => {
        const parsedGroupId = parseInt(groupId);
        if (!email || !username || isNaN(parsedGroupId)) {
            return toast.error('Vui lòng điền đầy đủ thông tin');
        }

        try {
            const response = await updateUser({
                id: dataModal.id,
                email,
                username,
                groupId: parsedGroupId
            });

            if (response?.data?.EC === 0) {
                toast.success(response.data.EM);
                refreshUsers();
                handleClose();
            } else {
                toast.error(response?.data?.EM || 'Có lỗi xảy ra');
            }
        } catch (error) {
            console.error("❌ Error response:", error?.response?.data || error.message);
            toast.error('Lỗi khi xử lý yêu cầu');
        }
    };

    return (
        <Modal show={show} onHide={handleClose}>
            <Modal.Header closeButton>
                <Modal.Title>Chỉnh sửa nhóm người dùng</Modal.Title>
            </Modal.Header>
            <Modal.Body>
                <Form>
                    <Form.Group controlId="formEmail">
                        <Form.Label>Email</Form.Label>
                        <Form.Control
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </Form.Group>

                    <Form.Group controlId="formUsername">
                        <Form.Label>Tên người dùng</Form.Label>
                        <Form.Control
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </Form.Group>

                    <Form.Group controlId="formGroupId">
                        <Form.Label>Nhóm người dùng (groupId)</Form.Label>
                        <Form.Control
                            type="number"
                            value={groupId}
                            onChange={(e) => setGroupId(e.target.value)}
                            placeholder="Nhập groupId (VD: 1, 2, 3...)"
                        />
                    </Form.Group>
                </Form>
            </Modal.Body>
            <Modal.Footer>
                <Button variant="secondary" onClick={handleClose}>Hủy</Button>
                <Button variant="primary" onClick={handleSubmit}>Lưu</Button>
            </Modal.Footer>
        </Modal>
    );
};

export default ModalEditUser;
