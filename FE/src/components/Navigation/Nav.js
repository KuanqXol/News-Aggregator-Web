import React, { useState } from 'react';
import './Nav.scss';
import { NavLink, useLocation, useHistory } from 'react-router-dom';

const Nav = () => {
    const history = useHistory();
    const location = useLocation();
    const session = sessionStorage.getItem('account');
    const account = session ? JSON.parse(session) : null;
    const userId = account?.user?.id;
    const username = account?.user?.username;

    const [searchTerm, setSearchTerm] = useState('');

    const handleLogout = () => {
        sessionStorage.removeItem('account');
        history.push('/');
        window.location.reload();
    };

    const handleSearch = (e) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            history.push(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
            setSearchTerm('');
        }
    };

    return (
        <div className="nav-header">
            {/* Top: Logo + Auth */}
            <div className="nav-top">
                <div className="nav-logo">
                    <NavLink to="/">
                        <i className="ion-android-globe"></i>
                        <h1><span>The PTIT Time</span></h1>
                    </NavLink>
                </div>
                <div className="nav-top-info">
                    <span>📍 Việt Nam | 🕒 {new Date().toLocaleDateString('vi-VN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>


                <div className="nav-auth-container">
                    {session ? (
                        <>
                            <NavLink to={`/profile/${userId}`}>
                                <button className="nav-profile-btn">
                                    <i className="ion-person"></i> {username || 'Hồ sơ'}
                                </button>
                            </NavLink>
                            <button className="nav-logout-btn" onClick={handleLogout}>
                                <i className="ion-log-out"></i> Đăng xuất
                            </button>
                        </>
                    ) : (
                        <>
                            <NavLink to="/Login">
                                <button className="nav-login-btn">
                                    <i className="ion-log-in"></i> Đăng nhập
                                </button>
                            </NavLink>
                            <NavLink to="/Register">
                                <button className="nav-signup-btn">
                                    <i className="ion-person-add"></i> Đăng ký
                                </button>
                            </NavLink>
                        </>
                    )}
                </div>

            </div>

            <div className="nav-separator"></div>

            {/* Bottom: Menu + Search */}
            <div className="nav-bottom">
                <ul className="nav-menu">
                    <li><NavLink to="/" exact>Trang chủ</NavLink></li>
                    {account?.user?.groupId === 1 && (
                        <li><NavLink to="/users">User</NavLink></li>
                    )}

                    <li><NavLink to="/projects">Đăng bài</NavLink></li>
                </ul>

                <form className="nav-search-bar" onSubmit={handleSearch}>
                    <input
                        type="text"
                        id="nav-search-box"
                        placeholder="Tìm kiếm trên The PTIT Time"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <button type="submit">Tìm kiếm</button>
                </form>
            </div>
        </div>
    );
};

export default Nav;
