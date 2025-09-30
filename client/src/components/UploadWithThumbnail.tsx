import { useState } from "react";
import axios from "axios";
import { useForm } from "react-hook-form";

interface FormData {
  image: FileList;
}

interface UploadedImage {
  originalUrl: string;
  thumbnailUrl: string;
}

export default function UploadWithThumbnail() {
  const { register, handleSubmit, reset } = useForm<FormData>();
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const onSubmit = async (data: FormData) => {
    if (!data.image || data.image.length === 0) {
      alert("Bạn phải chọn ảnh");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", data.image[0]);
      formData.append("upload_preset", "khanhlinh"); 

      const res = await axios.post(
        "https://api.cloudinary.com/v1_1/dzfvzzybz/image/upload",
        formData
      );

      const originalUrl: string = res.data.secure_url;

      const parts = originalUrl.split("/upload/");
      const thumbnailUrl = `${parts[0]}/upload/w_150,h_150,c_fill/${parts[1]}`;

      setImages((prev) => [
        ...prev,
        { originalUrl, thumbnailUrl },
      ]);

      reset();
    } catch (err) {
      console.error(err);
      alert("Upload thất bại");
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: "0 auto" }}>
      <h2>Upload ảnh + Thumbnail Cloudinary</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <input {...register("image")} type="file" accept="image/*" />
        <button type="submit">Upload</button>
      </form>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, 150px)",
          gap: "10px",
          marginTop: 20,
        }}
      >
        {images.map((img, idx) => (
          <div key={idx} style={{ cursor: "pointer" }}>
            <img
              src={img.thumbnailUrl}
              alt="thumbnail"
              style={{ width: "150px", height: "150px", objectFit: "cover" }}
              onClick={() => setSelectedImage(img.originalUrl)}
            />
          </div>
        ))}
      </div>

      {selectedImage && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            background: "rgba(0,0,0,0.8)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
          onClick={() => setSelectedImage(null)}
        >
          <img
            src={selectedImage}
            alt="original"
            style={{
              maxWidth: "90%",
              maxHeight: "90%",
              boxShadow: "0 0 10px #000",
            }}
          />
        </div>
      )}
    </div>
  );
}
