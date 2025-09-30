import { useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";
import Resizer from "react-image-file-resizer";

interface FormData {
  image: FileList;
}

export default function UploadCompressForm() {
  const { register, handleSubmit, reset } = useForm<FormData>();
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);

  const resizeFile = (file: File): Promise<Blob> =>
    new Promise((resolve) => {
      Resizer.imageFileResizer(
        file,
        800, 
        800, 
        "JPEG", 
        80, 
        0, 
        (uri) => {
          resolve(uri as Blob);
        },
        "blob" 
      );
    });

  const onSubmit = async (data: FormData) => {
    if (!data.image || data.image.length === 0) {
      alert("Bạn phải chọn ảnh");
      return;
    }

    try {
      const compressedBlob = await resizeFile(data.image[0]);

      const formData = new FormData();
      formData.append("file", compressedBlob, "compressed.jpg");

      formData.append("upload_preset", "khanhlinh");

      const res = await axios.post(
        "https://api.cloudinary.com/v1_1/dzfvzzybz/image/upload",
        formData
      );

      setUploadedUrl(res.data.secure_url);
      reset();
    } catch (err) {
      console.error(err);
      alert("Upload thất bại");
    }
  };

  return (
    <div style={{ maxWidth: 500, margin: "0 auto" }}>
      <h2>Upload ảnh (đã nén) lên Cloudinary</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div style={{ marginBottom: 10 }}>
          <label>Chọn ảnh:</label>
          <input {...register(
