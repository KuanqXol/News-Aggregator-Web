'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class User extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      User.belongsTo(models.Group);
      User.belongsToMany(models.Project, { through: 'Project_User' });
      User.hasMany(models.Post, {
        foreignKey: 'authorId',
        as: 'posts'
      });

      User.belongsToMany(models.Post, {
        through: 'Post_User',
        as: 'likedPosts',
        foreignKey: 'userId',
        otherKey: 'postId'
      });

    }
  }
  //object relational mapping
  User.init({
    email: DataTypes.STRING,
    password: DataTypes.STRING,
    username: DataTypes.STRING,
    groupId: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'User',
  });
  return User;
};