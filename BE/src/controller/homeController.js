const { json } = require("body-parser");

import e from 'express';
import userService from "../service/userService";

const handleHelloWorld = (req, res) => {
    return res.render("home.ejs");
}

const hanleUserPage = async (req, res) => {
    let userList = await userService.getUserList();
    return res.render("user.ejs",{userList});
}

const handleCreatePost = async (req, res) => {
    let postList = await userService.getPostList();
    return res.render("home.ejs",{postList});
}

const handleCreateUser = (req, res) => {
    let username = req.body.userName;
    let password = req.body.password;
    let email = req.body.email;

    userService.createNewUser(email, password, username);

    return res.redirect("/user");
}

const handleDeleteUser = async (req, res) => {
    await userService.deleteUser(req.params.id);
    return res.redirect("/user");
}

const getUpdateUserPage = async (req, res) => {
    let id = req.params.id;
    let user = await userService.getUserById(id);
    let userData = {};
    if(user && user.length > 0) {
        userData = user[0];
    }
    return res.render("user-update.ejs", {userData});
}

const handleUpdateUser = async (req, res) => {
    let username = req.body.userName;
    let email = req.body.email;
    let id = req.body.id;
    console.log(">>> check : ", req.body);
    await userService.updateUserInfo(email, username, id);

    return res.redirect("/user");
}

module.exports = {
    handleHelloWorld, hanleUserPage, handleCreateUser, handleDeleteUser, getUpdateUserPage, handleUpdateUser, handleCreatePost
}