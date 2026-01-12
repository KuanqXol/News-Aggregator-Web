import bcrypt from "bcryptjs";
import mysql from 'mysql2/promise';
import bluebird from 'bluebird';
import db from '../models/index.js';
import { where } from "sequelize";


const salt = bcrypt.genSaltSync(10);


const hashUserPassword = (userPassword) => {
    let hashPassword = bcrypt.hashSync(userPassword, salt);
    return hashPassword;
}

const createNewUser = async (email, password, username) => {
    
    let hashPass = hashUserPassword(password);

    try {

        await db.User.create({
            email: email,
            password: hashPass,
            username: username
        })

    } catch (error) {
        console.log(">>> check error: ", error);
    }
}

const getUserList = async() => {
    const connection = await mysql.createConnection({
        host: 'localhost',
        port: '3308',
        user: 'root',
        database: 'test',
    });

    // let newUser = await db.User.findOne({
    //     where: {id: 1},
    //     attributes: ['id', 'email', 'username'],
    //     include: {model: db.Group, attributes: ['id', 'name', 'description'],},
    //     raw: true,
    //     nest: true
    // });

    // // let roles = await db.Group.findOne({
    // //     where: {id: 2},
    // //     include: {model: db.Role },
    // //     raw: true,
    // //     nest: true
    // // });
    // let roles = await db.Role.findAll({
    //     include: {model: db.Group, where: {id: 1}},
    //     raw: true,
    //     nest: true
    // });
    // console.log(">>> check newUser: ", newUser);
    // console.log(">>> check roles: ", roles);

    let user = [];
    
    try {
        const [rows, fields] = await connection.execute('SELECT * FROM user');
        return rows;
    }catch (error) {
        console.log(">>> check error: ",error);
    }

}

const deleteUser = async(id) => {
    const connection = await mysql.createConnection({
        host: 'localhost',
        port: '3308',
        user: 'root',
        database: 'test',
    });
    try {
        const [rows, fields] = await connection.execute('DELETE FROM user WHERE id = ?', [id]);
        return rows;
    }catch (error) {
        console.log(">>> check error: ",error);
    }
}

const getUserById = async(id) => {
    const connection = await mysql.createConnection({
        host: 'localhost',
        port: '3308',
        user: 'root',
        database: 'test',
    });
    try {
        const [rows, fields] = await connection.execute('Select * FROM user WHERE id = ?', [id]);
        return rows;
    }catch (error) {
        console.log(">>> check error: ",error);
    }
}

const updateUserInfo = async (email, username, id) => {
    const connection = await mysql.createConnection({
        host: 'localhost',
        port: '3308',
        user: 'root',
        database: 'test',
    });
    try {
        const [rows, fields] = await connection.execute(' UPDATE user SET email = ?, username = ? where id = ? ', [email, username, id]);
        return rows;
    }catch (error) {
        console.log(">>> check error: ",error);
    }
}

const getPostList = async() => {
    const connection = await mysql.createConnection({
        host: 'localhost',
        port: '3308',
        user: 'root',
        database: 'test',
    });

    let post = [];
    
    try {
        const [rows, fields] = await connection.execute('SELECT * FROM posts');
        return rows;
    }catch (error) {
        console.log(">>> check error: ",error);
    }

}

module.exports = {
    createNewUser, getUserList, deleteUser, getUserById, updateUserInfo, getPostList
}