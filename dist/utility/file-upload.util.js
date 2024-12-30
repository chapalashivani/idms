"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.fileFilter = void 0;
const common_1 = require("@nestjs/common");
const allowedMimeTypes = [
    "application/pdf",
    "image/png",
    "image/jpeg",
    "image/tiff",
];
const fileFilter = (req, file, callback) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
        return callback(new common_1.BadRequestException("Invalid file type. Only PDF, PNG, JPG, JPEG, TIF and TIFF files are allowed"), false);
    }
    callback(null, true);
};
exports.fileFilter = fileFilter;
//# sourceMappingURL=file-upload.util.js.map