import React from 'react';
import { Modal, Form, Button } from 'react-bootstrap';

const ChangePasswordModal = ({
    show,
    onHide,
    password,
    newPassword,
    confirmPassword,
    setPassword,
    setNewPassword,
    setConfirmPassword,
    onSave
}) => (
    <Modal show={show} onHide={onHide}>
        <Modal.Header closeButton>
            <Modal.Title>Đổi mật khẩu</Modal.Title>
        </Modal.Header>
        <Modal.Body>
            <Form>
                <Form.Group className="mb-3">
                    <Form.Label>Mật khẩu hiện tại</Form.Label>
                    <Form.Control type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>Mật khẩu mới</Form.Label>
                    <Form.Control type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
                </Form.Group>
                <Form.Group className="mb-3">
                    <Form.Label>Nhập lại mật khẩu mới</Form.Label>
                    <Form.Control type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                </Form.Group>
            </Form>
        </Modal.Body>
        <Modal.Footer>
            <Button variant="secondary" onClick={onHide}>Hủy</Button>
            <Button variant="primary" onClick={onSave}>Xác nhận</Button>
        </Modal.Footer>
    </Modal>
);

export default ChangePasswordModal;
