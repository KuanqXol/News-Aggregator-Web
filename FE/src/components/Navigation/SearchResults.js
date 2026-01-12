import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './SearchResults.scss';
import { useLocation, useHistory } from 'react-router-dom';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const SearchResults = () => {
    const location = useLocation();
    const history = useHistory();
    const [results, setResults] = useState([]);
    const queryParams = new URLSearchParams(location.search);
    const searchTerm = queryParams.get('q') || '';

    useEffect(() => {
        const fetchResults = async () => {
            try {
                const account = JSON.parse(sessionStorage.getItem('account'));
                const userId = account?.user?.id;

                const response = await axios.get(`http://localhost:2207/api/v1/search?q=${encodeURIComponent(searchTerm)}`, {
                    params: { userId }
                });
                setResults(response.data);
            } catch (error) {
                console.error("Lỗi khi tìm kiếm:", error);
                toast.error("Lỗi khi tìm kiếm dữ liệu.");
            }
        };

        if (searchTerm) {
            fetchResults();
        }
    }, [searchTerm]);

    const handleLike = async (e, postId) => {
        e.stopPropagation();
        const account = JSON.parse(sessionStorage.getItem('account'));
        const userId = account?.user?.id;

        if (!userId) {
            toast.warning('Bạn cần đăng nhập để yêu thích bài viết.');
            return;
        }

        const post = results.find(post => post.id === postId);
        const isLiked = post?.liked;

        try {
            if (isLiked) {
                await axios.delete('http://localhost:2207/api/v1/like', {
                    data: { userId, postId },
                });
            } else {
                await axios.post('http://localhost:2207/api/v1/like', { userId, postId });
            }

            setResults(prevResults =>
                prevResults.map(p =>
                    p.id === postId ? { ...p, liked: !p.liked } : p
                )
            );

            toast.success(isLiked ? 'Đã bỏ thích bài viết' : 'Đã thích bài viết');
        } catch (error) {
            console.error('Lỗi khi xử lý yêu thích:', error);
            toast.error('Không thể cập nhật yêu thích lúc này.');
        }
    };

    return (
        <main>
            <div className="search-container">
                <h2 className="search-title">Kết quả tìm kiếm cho: "{searchTerm}"</h2>
                {results.length > 0 ? (
                    <div className="search-grid">
                        {results.map(post => {
                            const date = new Date(post.createdAt);
                            const day = date.getDate().toString().padStart(2, '0');
                            const month = date.toLocaleString('en-US', { month: 'short' });

                            return (
                                <div key={post.id} className="search-card" onClick={() => history.push(`/post/${post.id}`)}>
                                    <div className="search-img-wrapper">
                                        <img src={post.image} alt="thumbnail" />
                                        <div className="search-date">
                                            <span className="search-day">{day}</span>
                                            <span className="search-month">{month}</span>
                                        </div>
                                        <button className="search-heart" onClick={(e) => handleLike(e, post.id)}>
                                            {post.liked ? <FaHeart color="red" /> : <FaRegHeart color="white" />}
                                        </button>
                                    </div>
                                    <div className="search-content">
                                        <h3>{post.title}</h3>
                                        <p>
                                            {post.description?.split(' ').length > 30
                                                ? post.description.split(' ').slice(0, 30).join(' ') + ' [...]'
                                                : post.description}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <p className="search-empty">Không tìm thấy kết quả nào.</p>
                )}
            </div>
        </main>
    );
};

export default SearchResults;
