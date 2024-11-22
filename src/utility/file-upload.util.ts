import { BadRequestException } from "@nestjs/common";

const allowedMimeTypes = [
  "application/pdf", // PDF files
  "image/png", // PNG images
  "image/jpeg", // JPG/JPEG images
  "image/tiff", // TIF/TIFF images
];

export const fileFilter = (req, file, callback) => {
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return callback(
      new BadRequestException(
        "Invalid file type. Only PDF, PNG, JPG, JPEG, TIF and TIFF files are allowed"
      ),
      false
    );
  }
  callback(null, true);
};
