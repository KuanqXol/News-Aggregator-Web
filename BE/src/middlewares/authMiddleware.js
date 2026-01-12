import jwt from 'jsonwebtoken';

const authenticateToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];

    if (!token) {
        return res.status(401).json({ EM: 'Không có token.', EC: 1, DT: null });
    }

    jwt.verify(token, process.env.SECRET_KEY, (err, user) => {
        if (err) {
            return res.status(403).json({ EM: 'Token không hợp lệ.', EC: 1, DT: null });
        }
        req.user = user;
        next();
    });

};

export default authenticateToken;
