'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Post extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      Post.belongsTo(models.User, {
        foreignKey: 'authorId',
        as: 'author' // alias cho tác giả
      });

      Post.belongsToMany(models.User, {
        through: 'Post_User',
        as: 'likedUsers',
        foreignKey: 'postId',
        otherKey: 'userId'
      });
      Post.belongsTo(models.Category, { foreignKey: 'categoryId', as: 'category' });

    }
  }
  //object relational mapping
  Post.init({
    title: DataTypes.STRING,
    description: DataTypes.TEXT,
    image: DataTypes.STRING,
    content: DataTypes.TEXT,
    authorId: DataTypes.INTEGER,
    categoryId: DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'Post',
  });
  return Post;
}