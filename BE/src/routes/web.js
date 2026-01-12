import express from "express";
import homecController from "../controller/homeController";
import apiController from "../controller/apiController";
const app = express();
app.use(express.static('./public'));



const router = express.Router();
/**
 * 
 * @param {*} app : express app
 * @returns 
 */

const initWebRoutes = (app) => {
    router.get("/user", homecController.hanleUserPage);
    router.post("/users/create-user", homecController.handleCreateUser);
    router.post("/delete-user/:id", homecController.handleDeleteUser);
    router.get("/update-user/:id", homecController.getUpdateUserPage);
    router.post("/user/update-user", homecController.handleUpdateUser);
    router.get("/", homecController.handleCreatePost);

    router.get("/api/test-api", apiController.testApi);

    return app.use("/", router);

    

}

export default initWebRoutes;