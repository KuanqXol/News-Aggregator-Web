import express from "express";
import apiController from "../controller/apiController.js";
import upload from '../upload';
import userController from "../controller/userController";
import authenticateToken from '../middlewares/authMiddleware.js';
const authController = require('../controller/authController');
const app = express();
app.use(express.static('./public'));



const router = express.Router();
/**
 * 
 * @param {*} app : express app
 * @returns 
 */

const initApiRoutes = (app) => {
    router.get("/test-api", apiController.testApi);
    router.post("/Register", apiController.handleRegister);
    //router.post("/Login", apiController.handleLogin);
    router.get("/posts", apiController.handlePost);
    router.get('/my-posts', authenticateToken, apiController.handleMyPosts);
    router.get('/users/:id', authenticateToken, userController.getUserProfile);
    router.put('/users/:id/change-password', authenticateToken, userController.handleChangePassword);
    router.put('/user/update', authenticateToken, userController.updateProfile);
    router.get('/search', apiController.handleSearchPosts);




    router.post('/like', apiController.handleLikePost);
    router.delete('/like', apiController.handleUnlikePost);
    router.get('/users/:id/liked-posts', authenticateToken, userController.getLikedPostsByUser);




    router.post("/projects", upload.single('image'), apiController.handleCreateNewPost);
    router.post('/login', authController.login);
    router.post('/user/forgot-password', userController.forgotPassword)
    router.get("/post/:id", apiController.handleGetPostDetail);
    router.get("/categories", apiController.getAllCategories);
    router.put('/posts/:id', upload.single('image'), apiController.handleUpdatePost);

    router.delete("/posts/:id", apiController.handleDeletePost);




    router.get("/user/read", authenticateToken, userController.readFunc);
    router.post("/user/create", authenticateToken, userController.createFunc);
    router.put("/user/updateadmin", authenticateToken, userController.updateFunc);
    router.delete("/user/delete", authenticateToken, userController.deleteFunc);

    return app.use("/api/v1/", router);

}

export default initApiRoutes;