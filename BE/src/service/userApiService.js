import db from "../models/index";

const bcrypt = require('bcryptjs');
const saltRounds = 10;

const getAllUsers = async () => {
    try {
        let users = await db.User.findAll({
            attributes: ['id', 'email', 'username', 'groupId'],
            include: { model: db.Group, attributes: ['name'] }
        });

        if (users) {
            return {
                EM: 'get data success',
                EC: 0,
                DT: users
            }
        } else {
            return {
                EM: 'get data success',
                EC: 0,
                DT: []
            }
        }

    } catch (error) {
        console.log(">>> check error: ", error);
        return {
            EM: 'something wrong from server',
            EC: 1,
            DT: []
        }
    }
}

const getUserWithPaggination = async (page, limit) => {
    try {
        let offset = (page - 1) * limit;
        const { count, rows } = await db.User.findAndCountAll({
            offset: offset,
            limit: limit,
            attributes: ['id', 'email', 'username', 'groupId'],
            include: { model: db.Group, attributes: ['name'] }
        });

        let totalPages = Math.ceil(count / limit);

        let data = {
            totalRows: count,
            totalPages: totalPages,
            users: rows
        }
        //console.log(">>> check data: ",data);
        return {
            EM: 'fetch ok',
            EC: 0,
            DT: data
        }


    } catch (e) {
        console.log(">>> check error: ", e);
        return {
            EM: 'something wrong from server',
            EC: 1,
            DT: []
        }
    }
}

const createNewUser = async (data) => {
    try {
        const { email, username, password, groupId } = data;

        if (!email || !username || !password || !groupId) {
            return {
                EM: 'Thiếu thông tin bắt buộc',
                EC: 1,
                DT: []
            };
        }

        const existingUser = await db.User.findOne({ where: { email } });
        if (existingUser) {
            return {
                EM: 'Email đã tồn tại',
                EC: 2,
                DT: []
            };
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.User.create({
            email,
            username,
            password: hashedPassword,
            groupId
        });

        return {
            EM: 'Tạo người dùng thành công',
            EC: 0,
            DT: []
        };
    } catch (e) {
        console.log(e);
        return {
            EM: 'Lỗi từ máy chủ',
            EC: -1,
            DT: []
        };
    }
};


const updateUser = async (data) => {
    try {
        const { id, email, username, groupId } = data;

        if (!id || !email || !username || groupId === undefined) {
            return {
                EM: 'Thiếu thông tin bắt buộc',
                EC: 1,
                DT: []
            };
        }

        const parsedGroupId = Number(groupId);

        if (isNaN(parsedGroupId)) {
            return {
                EM: 'GroupId không hợp lệ',
                EC: 5,
                DT: []
            };
        }

        const user = await db.User.findOne({ where: { id } });
        if (!user) {
            return {
                EM: 'Người dùng không tồn tại',
                EC: 2,
                DT: []
            };
        }

        const existingEmailUser = await db.User.findOne({
            where: {
                email: email,
                id: { [db.Sequelize.Op.ne]: id }
            }
        });

        if (existingEmailUser) {
            return {
                EM: 'Email đã tồn tại',
                EC: 4,
                DT: []
            };
        }

        user.email = email;
        user.username = username;
        user.groupId = parsedGroupId;

        await user.save();


        return {
            EM: 'Cập nhật người dùng thành công',
            EC: 0,
            DT: []
        };
    } catch (e) {
        console.error("❌ Lỗi updateUser:", e);
        return {
            EM: 'Lỗi từ máy chủ',
            EC: -1,
            DT: []
        };
    }
};




const deleteUser = async (id) => {
    try {
        let user = await db.User.findOne({
            where: { id: id }
        })
        if (user) {
            await user.destroy();
            return {
                EM: 'Delete user successed',
                EC: 0,
                DT: []
            }
        } else {
            return {
                EM: 'user not found',
                EC: 2,
                DT: []
            }
        }
    } catch (e) {
        console.log(e);
        return {
            EM: 'error from server',
            EC: 1,
            DT: []
        }
    }
}

const getUserProfileById = async (userId) => {
    try {
        const user = await db.User.findByPk(userId, {
            attributes: ['id', 'username', 'email', 'groupId'],
            include: [
                {
                    model: db.Post,
                    as: 'posts',
                    attributes: ['id', 'title', 'description', 'createdAt'],
                    include: [
                        {
                            model: db.Category,
                            as: 'category',
                            attributes: ['name'],
                        },
                    ],
                },
            ],
        });

        if (!user) {
            return {
                EM: 'Không tìm thấy người dùng.',
                EC: 1,
                DT: null,
            };
        }

        return {
            EM: 'OK',
            EC: 0,
            DT: user,
        };
    } catch (error) {
        console.error('Lỗi khi lấy hồ sơ người dùng:', error);
        return {
            EM: 'Lỗi từ máy chủ.',
            EC: -1,
            DT: null,
        };
    }
};





module.exports = {
    getAllUsers, createNewUser, updateUser, deleteUser, getUserWithPaggination, getUserProfileById
}