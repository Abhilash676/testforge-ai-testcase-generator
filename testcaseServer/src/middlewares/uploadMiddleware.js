import multer from "multer";
import path from "path";
import { mkdir } from "fs/promises";
import { ApiError } from "../utils/ApiError.js";
import { safeFileName } from "../utils/security.js";

const uploadDirectory = path.resolve(process.cwd(), "uploads");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    mkdir(uploadDirectory, { recursive: true }).then(() => cb(null, uploadDirectory)).catch(cb);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${safeFileName(file.originalname)}`);
  }
});

export const uploadZip = multer({
  storage,
  limits: { fileSize: (Number(process.env.MAX_UPLOAD_MB) || 25) * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (path.extname(file.originalname).toLowerCase() !== ".zip") {
      return cb(new ApiError(400, "Only ZIP repository uploads are supported"));
    }
    return cb(null, true);
  }
});
