const multer = require('multer');
const path = require('path');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
    const uzanti = path.extname(file.originalname).toLowerCase();
    if (uzanti === '.json' || file.mimetype === 'application/json') {
        cb(null, true);
    } else {
        cb(new Error('Sadece .json dosyaları yüklenebilir!'), false);
    }
};

const uploadJson = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }
});

module.exports = uploadJson;