import React, { useState } from 'react';
import './Footer.scss';
import { NavLink, useLocation, useHistory } from 'react-router-dom';

const Footer = () => {
    const history = useHistory();
    const location = useLocation();
    return (
        <div>
            <footer className="footer">
                <div className="footer-container">
                    <div className="footer-section about">
                        <h4>About The PTIT Time</h4>
                        <p>The PTIT Time là một trong những trang báo tổng hợp chi tiết các thông tin nhanh nhất</p>
                    </div>
                    <div className="footer-section contact">
                        <h4>Contact Details</h4>
                        <ul>
                            <li><NavLink to="/"><i className="fa fa-globe"></i> www.ThePtitTime.com</NavLink></li>
                            <li><i className="fa fa-envelope"></i> ptit@st.ptit-uni.edu.vn</li>
                            <li><i className="fa fa-phone"></i> +84 39 881 9950</li>
                            <li><i className="fa fa-map-marker"></i>Hà Đông, hà Nội</li>
                        </ul>
                    </div>
                </div>
            </footer >
        </div >
    )
}

export default Footer