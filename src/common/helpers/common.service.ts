import * as dotenv from "dotenv";
dotenv.config();
import axios from "axios";
const FormData = require("form-data");

const url = process.env.PYTHON_PROCESS_URL; 

const pythonProcess = async (file: Express.Multer.File, tempId: string): Promise<any> => {
  const formData = new FormData();
  formData.append("file", file.buffer, file.originalname);
  formData.append("temp_id", tempId);
  try {
    const response = await axios.post(`${url}/process-import-file`, formData, {
      headers: {
        ...formData.getHeaders(),
      },
    });
    
    return response.data;
  } catch (error) {
    return { success: false, message: error.message };
  }
};


export const commonService = {
  pythonProcess,
};
