import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import './PostDetail.scss';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { toast } from 'react-toastify';

const PostDetail = () => {
    const { id } = useParams();
    const [post, setPost] = useState(null);
    const [relatedPosts, setRelatedPosts] = useState([]);
    const [liked, setLiked] = useState(false);

    const account = JSON.parse(sessionStorage.getItem("account"));
    const userId = account?.user?.id;

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await axios.get("http://localhost:2207/api/v1/posts", {
                    params: { userId }
                });
                if (res.data.EC === 0) {
                    const allPosts = res.data.DT;
                    const currentPost = allPosts.find(p => p.id === parseInt(id));
                    const related = allPosts
                        .filter(p => p.categoryId === currentPost?.categoryId && p.id !== currentPost.id)
                        .sort(() => 0.5 - Math.random())
                        .slice(0, 3);

                    setPost(currentPost);
                    setRelatedPosts(related);
                    setLiked(userId ? currentPost?.liked || false : false);
                }
            } catch (error) {
                console.error("Error fetching post details", error);
            }
        };

        fetchData();
    }, [id, userId]);

    const handleLike = async () => {
        if (!userId) {
            toast.warning('Bạn cần đăng nhập để yêu thích bài viết.');
            return;
        }

        try {
            if (liked) {
                await axios.delete('http://localhost:2207/api/v1/like', {
                    data: { userId, postId: post.id }
                });
                toast.success("Đã bỏ thích bài viết");
            } else {
                await axios.post('http://localhost:2207/api/v1/like', {
                    userId, postId: post.id
                });
                toast.success("Đã thích bài viết");
            }

            setLiked(!liked);
        } catch (err) {
            console.error("Lỗi xử lý thích:", err);
            toast.error("Không thể cập nhật thích.");
        }
    };

    if (!post) return <div>Loading...</div>;

    return (
        <div className="post-detail-container d-flex">
            <div className="main-post flex-grow-1">
                <h1>{post.title}</h1>
                <img src={post.image} alt={post.title} />
                <div className="post-meta">
                    <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="post-content">
                    <p>{post.content}</p>
                </div>

                <div className="post-like-button mt-3">
                    <button onClick={handleLike} className="btn btn-outline-danger">
                        {liked ? <FaHeart color="red" /> : <FaRegHeart />} {liked ? 'Đã thích' : 'Thích'}
                    </button>
                </div>
            </div>

            <div className="related-posts ms-4" style={{ width: '300px' }}>
                <h5>Bài viết cùng thể loại</h5>
                {relatedPosts.map((rel, idx) => (
                    <Link
                        to={`/post/${rel.id}`}
                        key={idx}
                        className="related-item mb-3"
                        style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
                    >
                        <img src={rel.image} alt={rel.title} style={{ width: '100%', height: 'auto' }} />
                        <h6>{rel.title}</h6>
                        <p style={{ fontSize: '14px' }}>
                            {rel.description?.split(' ').slice(0, 20).join(' ') + '...'}
                        </p>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default PostDetail;
