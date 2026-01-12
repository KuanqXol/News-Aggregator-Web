import db from '../models/index';
import bcrypt from "bcryptjs";


const salt = bcrypt.genSaltSync(10);

const hashUserPassword = (userPassword) => {
    let hashPassword = bcrypt.hashSync(userPassword, salt);
    return hashPassword;
}

const checkEmailExist = async (userEmail) => {
    let user = await db.User.findOne({
        where: { email: userEmail },
    });
    if (user) {
        return true;
    }
    return false;
}


const registerNewUser = async (rawUserData) => {
    try {
        let isEmailExit = await checkEmailExist(rawUserData.email);
        if (isEmailExit === true) {
            return {
                EM: "Email đã tồn tại",
                EC: 1
            }
        }
        let hashPassword = hashUserPassword(rawUserData.password);

        await db.User.create({
            email: rawUserData.email,
            password: hashPassword,
            username: rawUserData.username,
            groupId: 3
        });
        return {
            EM: "Tạo mới người dùng thành công",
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

const checkPassword = (inputPassword, hashPassword) => {
    return bcrypt.compareSync(inputPassword, hashPassword);
}

const handleUserLogin = async (rawData) => {
    try {
        let user = await db.User.findOne({
            where: { email: rawData.email }
        });
        if (user) {
            console.log("Thấy người dùng với email: ", rawData.email,)
            let isCorrectPassword = checkPassword(rawData.password, user.password);
            if (isCorrectPassword === true) {
                return {
                    EM: "ok",
                    EC: 0,
                    DT: ''
                }
            }
        }
        console.log("không thấy tài khoản với email: ", rawData.email, " password: ", rawData.password);
        return {
            EM: "Email hoặc mật khẩu không chính xác",
            EC: 1,
            DT: ''
        }

    } catch (error) {
        console.log(">>> check error: ", error);
        return {
            EM: "Something wrong with the server",
            EC: -2
        }

    }
}

module.exports = {
    registerNewUser, handleUserLogin
}