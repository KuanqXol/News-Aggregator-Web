import db from '../models';

const getPostList = async (userId) => {
  try {
    const posts = await db.Post.findAll({
      include: [
        {
          model: db.Category,
          as: 'category',
          attributes: ['name'],
        },
        {
          model: db.User,
          as: 'likedUsers',
          attributes: ['id'],
          through: { attributes: [] },
          where: userId ? { id: userId } : undefined,
          required: false,
        }
      ]
    });

    const enrichedPosts = posts.map(post => ({
      ...post.get({ plain: true }),
      liked: post.likedUsers && post.likedUsers.length > 0
    }));

    return {
      EC: 0,
      EM: 'OK',
      DT: enrichedPosts,
    };
  } catch (err) {
    console.error('Lỗi trong getPostList:', err);
    return {
      EC: 1,
      EM: 'Lỗi server',
      DT: [],
    };
  }
};




const createNewPost = async (data) => {
  try {
    await db.Post.create({
      title: data.title,
      content: data.content,
      image: data.image,
      description: data.description,
      authorId: data.authorId,
      categoryId: data.categoryId
    });
    return {
      EM: "Đăng bài thành công",
      EC: 0
    }
  } catch (e) {
    console.log(">>> check error: ", e);
    return {
      EM: "Something wrong with the server",
      EC: -2
    }
  }
}

const get_PostList = async (id) => {
  try {
    // Tìm bài viết với id cụ thể
    const post = await db.Post.findOne({
      where: { id: id },  // Tìm theo id truyền vào
    });

    // Kiểm tra nếu không có bài viết nào
    if (!post) {
      return {
        EC: 1,
        EM: 'Bài viết không tồn tại',
        DT: [],
      };
    }

    return {
      EC: 0,
      EM: 'OK',
      DT: post,  // Trả về dữ liệu bài viết
    };
  } catch (err) {
    console.error('Lỗi trong get_PostDetail:', err);

    return {
      EC: 1,
      EM: 'Lỗi server',
      DT: [],
    };
  }
};



export default {
  getPostList, createNewPost, get_PostList
};
