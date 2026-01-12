import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Cấu hình lưu trữ tệp
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = 'D:/code/Web/BTL Web/FE/public/image';  // Thư mục lưu ảnh

        // Kiểm tra xem thư mục có tồn tại không, nếu không thì tạo
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true }); // Tạo thư mục nếu không có
        }

        cb(null, uploadPath);  // Lưu vào thư mục 'src/public/image'
    },
    filename: (req, file, cb) => {
        const fileName = Date.now() + path.extname(file.originalname);  // Tạo tên file duy nhất
        cb(null, fileName);
    }
});

// Kiểm tra loại file (chỉ cho phép ảnh)
const fileFilter = (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
        cb(null, true);  // Chấp nhận file ảnh
    } else {
        cb(new Error('Chỉ cho phép tải ảnh lên'), false);  // Từ chối nếu không phải ảnh
    }
};

// Khởi tạo multer với các cấu hình
const upload = multer({ storage: storage, fileFilter: fileFilter });

export default upload;
