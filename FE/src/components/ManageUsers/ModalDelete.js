import Button from 'react-bootstrap/Button';
import Modal from 'react-bootstrap/Modal';

const ModalDelete = (props) => {
    return(
        <>
        <Modal show={props.show} onHide={props.handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Xác nhận</Modal.Title>
        </Modal.Header>
        <Modal.Body>Bạn muốn xóa người dùng này: {props.dataModal.email}</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={props.handleClose}>
            Quay lại
          </Button>
          <Button variant="primary" onClick={props.confirmDelete}>
            Xác nhận xóa
          </Button>
        </Modal.Footer>
      </Modal>
        </>
    )
}

export default ModalDelete;