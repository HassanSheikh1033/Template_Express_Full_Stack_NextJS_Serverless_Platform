import axios from "axios";
import fs from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";

export const downloadImage = async (imageUrl: string) => {
  try {
    const response = await axios({
      url: imageUrl,
      responseType: "arraybuffer", // Download binary data
    });

    const fileName = `${uuidv4()}.jpg`; // Generate a unique file name
    const filePath = path.join(process.cwd(), "public", "uploads", fileName);

    // Ensure the directory exists
    fs.mkdirSync(path.dirname(filePath), { recursive: true });

    // Save the image locally
    fs.writeFileSync(filePath, response.data);

    return `/uploads/${fileName}`; // Return relative path to be used in Next.js
  } catch (error) {
    console.error("Error downloading image:", error);
    throw new Error("Failed to download image");
  }
};
