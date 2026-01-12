import React, { useState, useEffect } from "react";
import { fetchAllUsers, deleteUser } from "../../services/userServices";
import './Users.scss';
import ReactPaginate from "react-paginate";
import { toast } from "react-toastify";
import ModalDelete from "./ModalDelete";
import ModalEditUser from "./ModalEditUser";
import ModalCreateUser from "./ModalCreateUser";
import { Button } from "react-bootstrap";

const Users = () => {
    const [listUsers, setListUsers] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [currentLimit] = useState(5);
    const [totalPages, setTotalPages] = useState(0);
    const [isOpenModalDelete, setIsOpenModalDelete] = useState(false);
    const [isOpenModalEditUser, setIsOpenModalEditUser] = useState(false);
    const [isOpenModalCreateUser, setIsOpenModalCreateUser] = useState(false);
    const [dataModal, setDataModal] = useState({});

    useEffect(() => {
        fetchUsers();
    }, [currentPage]);

    const fetchUsers = async () => {
        try {
            const response = await fetchAllUsers(currentPage, currentLimit);
            if (response?.data?.EC === 0) {
                setTotalPages(response.data.DT.totalPages);
                setListUsers(response.data.DT.users);
            } else {
                toast.error(response.data.EM || 'Lỗi lấy danh sách người dùng.');
            }
        } catch (error) {
            toast.error(error.response?.status === 403 ? 'Không có quyền truy cập.' : 'Lỗi máy chủ.');
        }
    };

    const handlePageClick = (event) => {
        setCurrentPage(+event.selected + 1);
    };

    const handleDeleteUser = (user) => {
        setDataModal(user);
        setIsOpenModalDelete(true);
    };

    const handleCloseDelete = () => {
        setIsOpenModalDelete(false);
        setDataModal({});
    };

    const confirmDelete = async () => {
        const response = await deleteUser(dataModal);
        if (response?.data?.EC === 0) {
            toast.success(response.data.EM);
            fetchUsers();
            setIsOpenModalDelete(false);
        } else {
            toast.error(response?.data?.EM || 'Xoá thất bại');
        }
    };

    const handleEditUser = (user) => {
        setDataModal(user);
        setIsOpenModalEditUser(true);
    };

    const handleAddUser = () => {
        setIsOpenModalCreateUser(true);
    };

    const handleCloseEditUser = () => {
        setIsOpenModalEditUser(false);
        setDataModal({});
    };

    const handleCloseCreateUser = () => {
        setIsOpenModalCreateUser(false);
    };

    return (
        <>
            <div className="container">
                <div className="manage-users-container">
                    <div className="user-header d-flex justify-content-between align-items-center mb-3">
                        <h3>Quản lý người dùng</h3>
                        <div>
                            <Button variant="primary" onClick={handleAddUser}>Thêm người dùng</Button>
                        </div>
                    </div>
                    <div className="user-body">
                        <table className="table table-bordered table-hover">
                            <thead>
                                <tr>
                                    <th>STT</th>
                                    <th>ID</th>
                                    <th>Email</th>
                                    <th>Username</th>
                                    <th>Group</th>
                                    <th>Hành động</th>
                                </tr>
                            </thead>
                            <tbody>
                                {listUsers.length > 0 ? listUsers.map((item, index) => (
                                    <tr key={`row-${index}`}>
                                        <td>{index + 1}</td>
                                        <td>{item.id}</td>
                                        <td>{item.email}</td>
                                        <td>{item.username}</td>
                                        <td>{item.Group?.name || ''}</td>
                                        <td>
                                            {item.groupId !== 1 && (
                                                <>
                                                    <Button variant="warning" className="me-2" onClick={() => handleEditUser(item)}>Sửa</Button>
                                                    <Button variant="danger" onClick={() => handleDeleteUser(item)}>Xóa</Button>
                                                </>
                                            )}
                                        </td>
                                    </tr>
                                )) : (
                                    <tr><td colSpan="6">Không tìm thấy người dùng</td></tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                    {totalPages > 0 &&
                        <div className="user-footer">
                            <ReactPaginate
                                nextLabel="Sau >"
                                onPageChange={handlePageClick}
                                pageRangeDisplayed={2}
                                marginPagesDisplayed={2}
                                pageCount={totalPages}
                                previousLabel="< Trước"
                                pageClassName="page-item"
                                pageLinkClassName="page-link"
                                previousClassName="page-item"
                                previousLinkClassName="page-link"
                                nextClassName="page-item"
                                nextLinkClassName="page-link"
                                breakLabel="..."
                                breakClassName="page-item"
                                breakLinkClassName="page-link"
                                containerClassName="pagination"
                                activeClassName="active"
                            />
                        </div>
                    }
                </div>
            </div>

            <ModalDelete
                show={isOpenModalDelete}
                handleClose={handleCloseDelete}
                confirmDelete={confirmDelete}
                dataModal={dataModal}
            />

            <ModalEditUser
                show={isOpenModalEditUser}
                handleClose={handleCloseEditUser}
                dataModal={dataModal}
                refreshUsers={fetchUsers}
            />

            <ModalCreateUser
                show={isOpenModalCreateUser}
                handleClose={handleCloseCreateUser}
                refreshUsers={fetchUsers}
            />
        </>
    );
};

export default Users;
