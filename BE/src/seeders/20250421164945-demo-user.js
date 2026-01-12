'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    /**
     * Add seed commands here.
     *
     * Example:
     * 
    */
    await queryInterface.bulkInsert('User', 
      [
        {
         email: 'John@mm',
         password: '123',
          username: 'f1'
        },
        {
          email: 'Jo@lm',
          password: '456',
           username: 'ff3'
         },
         {
          email: 'Joh@123',
          password: '456456',
           username: 'ffm'
         }
      ], {});
  },

  async down (queryInterface, Sequelize) {
    /**
     * Add commands to revert seed here.
     *
     * Example:
     * await queryInterface.bulkDelete('People', null, {});
     */
  }
};
