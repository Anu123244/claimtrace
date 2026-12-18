
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Upload folder
const uploadDirectory = path.join(
    __dirname,
    '..',
    'public',
    'uploads'
);

// Create upload folder if it does not exist
if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, {
        recursive: true
    });
}

// Allowed image extensions
const allowedExtensions = [
    '.jpg',
    '.jpeg',
    '.png'
];

// Allowed image MIME types
const allowedMimeTypes = [
    'image/jpeg',
    'image/png'
];

// Storage configuration
const storage = multer.diskStorage({

    destination: (req, file, cb) => {

        cb(null, uploadDirectory);

    },

    filename: (req, file, cb) => {

        const extension = path.extname(
            file.originalname
        ).toLowerCase();

        const filename =
            Date.now() +
            '-' +
            Math.round(Math.random() * 1000000) +
            extension;

        cb(null, filename);

    }

});

// Multer configuration
const upload = multer({

    storage: storage,

    limits: {
        fileSize: 2 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {

        const extension = path.extname(
            file.originalname
        ).toLowerCase();

        const isAllowedExtension =
            allowedExtensions.includes(extension);

        const isAllowedMimeType =
            allowedMimeTypes.includes(file.mimetype);

        if (
            isAllowedExtension &&
            isAllowedMimeType
        ) {

            return cb(null, true);

        }

        cb(
            new Error(
                'Only JPG, JPEG and PNG images are allowed.'
            )
        );

    }

});

module.exports = upload;
