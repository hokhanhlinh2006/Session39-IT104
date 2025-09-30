import { useState } from "react";
import { useForm } from "react-hook-form";
import axios from "axios";

interface FormData {
  description: string;
  image: FileList;
}

export default function UploadForm() {
  const { register, handleSubmit, reset } = useForm<FormData>();
  const [uploaded, setUploaded] = useState<{
    url: string;
    desc: string;
  } | null>(null);

  const onSubmit = async (data: FormData) => {
    if (!data.image || data.image.length === 0) {
      alert("Bạn phải chọn ảnh");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("file", data.image[0]);

      formData.append("upload_preset", "unsigned_upload"); 

      const res = await axios.post(
        "https://api.cloudinary.com/v1_1/dzfvzzybz/image/upload", 
        formData
      );

      const imageUrl = res.data.secure_url;

      setUploaded({ url: imageUrl, desc: data.description });

      reset();
    } catch (err) {
      console.error(err);
      alert("Upload thất bại");
    }
  };

  return (
    <div style={{ maxWidth: 500, margin: "0 auto" }}>
      <h2>Upload ảnh lên Cloudinary</h2>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div style={{ marginBottom: 10 }}>
          <label>Mô tả ảnh:</label>
          <input
            {...register("description")}
            type="text"
            placeholder="Nhập mô tả ảnh"
            style={{ width: "100%" }}
          />
        </div>
        <div style={{ marginBottom: 10 }}>
          <label>Chọn ảnh:</label>
          <input {...register("image")} type="file" accept="image/*" />
        </div>
        <button type="submit">Upload</button>
      </form>

      {uploaded && (
        <div style={{ marginTop: 20 }}>
          <p>{uploaded.desc}</p>
          <img
            src={uploaded.url}
            alt="uploaded"
            style={{ maxWidth: "100%", border: "1px solid #ccc" }}
          />
        </div>
      )}
    </div>
  );
}
