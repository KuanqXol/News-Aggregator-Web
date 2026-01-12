import React, { useState } from 'react';
import { Modal, Button, Form } from 'react-bootstrap';
import { createUser } from '../../services/userServices';
import { toast } from 'react-toastify';

const ModalCreateUser = ({ show, handleClose, refreshUsers }) => {
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [groupId, setGroupId] = useState('');

  const handleSubmit = async () => {
    const parsedGroupId = parseInt(groupId);
    if (!email || !username || !password || isNaN(parsedGroupId)) {
      return toast.error('Vui lòng điền đầy đủ thông tin');
    }

    try {
      const response = await createUser({ email, username, password, groupId: parsedGroupId });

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
        <Modal.Title>Thêm người dùng</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group controlId="formEmail">
            <Form.Label>Email</Form.Label>
            <Form.Control type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Form.Group>

          <Form.Group controlId="formUsername">
            <Form.Label>Tên người dùng</Form.Label>
            <Form.Control type="text" value={username} onChange={(e) => setUsername(e.target.value)} />
          </Form.Group>

          <Form.Group controlId="formPassword">
            <Form.Label>Mật khẩu</Form.Label>
            <Form.Control type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Form.Group>

          <Form.Group controlId="formGroupId">
            <Form.Label>Group ID</Form.Label>
            <Form.Control type="number" value={groupId} onChange={(e) => setGroupId(e.target.value)} />
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={handleClose}>Hủy</Button>
        <Button variant="primary" onClick={handleSubmit}>Thêm</Button>
      </Modal.Footer>
    </Modal>
  );
};

export default ModalCreateUser;