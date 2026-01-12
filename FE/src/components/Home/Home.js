import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './Home.scss';
import { useHistory } from 'react-router-dom';
import { FaHeart, FaRegHeart } from 'react-icons/fa';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";

const Home = () => {
  const [posts, setPosts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('Tất cả');
  const [currentPage, setCurrentPage] = useState(1);
  const [showLikedOnly, setShowLikedOnly] = useState(false);
  const postsPerPage = 9;
  const history = useHistory();

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const account = JSON.parse(sessionStorage.getItem('account'));
        const userId = account?.user?.id;

        const response = await axios.get('http://localhost:2207/api/v1/posts', {
          params: { userId },
        });

        if (response.data.EC === 0) {
          const enrichedPosts = response.data.DT.map(post => ({
            ...post,
            categoryName: post.category?.name || 'Không rõ',
            liked: userId ? post.liked || false : false,
          }))
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
          // .reverse(); // newest first
          setPosts(enrichedPosts);
        }
      } catch (error) {
        console.error('Lỗi khi lấy bài viết', error);
        toast.error('Lỗi khi lấy bài viết');
      }
    };

    fetchPosts();
  }, []);

  const sliderSettings = {
    dots: true,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 5000,
    arrows: true,
  };

  const topFivePosts = posts.slice(0, 5);
  const categories = ['Tất cả', ...new Set(posts.map(post => post.categoryName).filter(Boolean))];

  const filteredPosts = posts.filter(post => {
    const categoryMatch =
      selectedCategory === 'Tất cả' || post.categoryName === selectedCategory;
    const likedMatch = !showLikedOnly || post.liked;
    return categoryMatch && likedMatch;
  });

  const totalPages = Math.ceil(filteredPosts.length / postsPerPage);
  const indexOfLastPost = currentPage * postsPerPage;
  const indexOfFirstPost = indexOfLastPost - postsPerPage;
  const currentPosts = filteredPosts.slice(indexOfFirstPost, indexOfLastPost);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  const handleLike = async (e, postId) => {
    e.stopPropagation();
    const account = JSON.parse(sessionStorage.getItem('account'));
    const userId = account?.user?.id;

    if (!userId) {
      toast.warning('Bạn cần đăng nhập để yêu thích bài viết.');
      return;
    }

    const post = posts.find(post => post.id === postId);
    const isLiked = post?.liked;

    try {
      if (isLiked) {
        await axios.delete('http://localhost:2207/api/v1/like', {
          data: { userId, postId },
        });
      } else {
        await axios.post('http://localhost:2207/api/v1/like', { userId, postId });
      }

      setPosts(prevPosts =>
        prevPosts.map(p =>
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
      <div className="home-slider">
        <Slider {...sliderSettings}>
          {topFivePosts.map((post, index) => (
            <div key={index} className="slider-item" onClick={() => history.push(`/post/${post.id}`)}>
              <div className="slider-img-wrapper">
                <img src={post.image} alt={post.title} />
                <div className="slider-caption">
                  <h2>{post.title}</h2>
                  <p>{post.description?.slice(0, 150)}...</p>
                </div>
              </div>
            </div>
          ))}
        </Slider>
      </div>

      <div className="home-home-container">
        <div className="home-home-banner">
          <h1 style={{ color: 'red' }}>Những Bài Báo Mới Nhất</h1>
        </div>

        <div className="home-home-category-filter home-mb-4">
          <label htmlFor="category" className="home-home-me-2">Chọn thể loại:</label>
          <select id="category" value={selectedCategory} onChange={(e) => {
            setSelectedCategory(e.target.value);
            setCurrentPage(1);
          }}>
            {categories.map((category, index) => (
              <option key={index} value={category}>{category}</option>
            ))}
          </select>

          <div className="home-home-form-check home-mt-2">
            <input type="checkbox" className="home-home-form-check-input" id="likedOnly" checked={showLikedOnly}
              onChange={() => setShowLikedOnly(!showLikedOnly)} />
            <label className="home-home-form-check-label" htmlFor="likedOnly">Chỉ hiển thị bài đã thích</label>
          </div>
        </div>

        <div className="home-home-posts-grid">
          {currentPosts.map((item) => {
            const date = new Date(item.createdAt);
            const day = date.getDate().toString().padStart(2, '0');
            const month = date.toLocaleString('en-US', { month: 'short' });

            return (
              <div key={item.id} className="home-home-post-card" onClick={() => history.push(`/post/${item.id}`)}>
                <div className="home-home-image-container">
                  <img src={item.image} alt="thumbnail" />
                  <div className="home-home-date">
                    <span className="home-home-day">{day}</span>
                    <span className="home-home-month">{month}</span>
                  </div>
                  <button className="home-home-heart-icon" onClick={(e) => handleLike(e, item.id)}>
                    {item.liked ? (
                      <FaHeart color="red" />
                    ) : (
                      <FaRegHeart color="white" />
                    )}
                  </button>
                </div>
                <div className="home-home-post-content">
                  <h3>{item.title}</h3>
                  <p>
                    {item.description.split(' ').length > 30
                      ? item.description.split(' ').slice(0, 30).join(' ') + ' [...]'
                      : item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <div className="home-home-pagination">
          {Array.from({ length: totalPages }, (_, index) => (
            <button key={index} className={`page-btn ${currentPage === index + 1 ? 'active' : ''}`}
              onClick={() => paginate(index + 1)}>
              {index + 1}
            </button>
          ))}
        </div>
      </div>
      <div class="bottom">
        <div>
          <iframe width="600" height="400" src="https://www.youtube.com/embed/B32Zsp33HpQ?si=iqveWJTXimnyFtH4" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
          <p id="video-description">ÁC MỘNG THI ĐẠI HỌC, NƠI NÀO ĐÁNG SỢ NHẤT?</p>
        </div>
        <div class="separatorvideo"></div>
        <div>
          <div class="video">
            <iframe width="250" height="150" src="https://www.youtube.com/embed/8HGVnsw6caI?si=nveJguOgfvDt7rq4" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
            <p id="video-description">56 người chết trong vụ cháy chung cư mini ở Hà Nội</p>
            <div class="separatorvideobottom"></div>
          </div>
          <div class="video">
            <iframe width="250" height="150" src="https://www.youtube.com/embed/zRS1bRXfmeI?si=D6nUAfQCakhTyREw" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
            <p id="video-description">Giá vàng hôm nay 9999 ngày 9 tháng 6 năm 2024- GIÁ VÀNG SJC MỚI NHẤT- Bảng giá vàng 24k 18k 14k 10k</p>
            <div class="separatorvideobottom"></div>
          </div>
        </div>
      </div>

      <ToastContainer position="top-right" autoClose={2000} hideProgressBar newestOnTop />
    </main>

  );
};

export default Home;
