import React, { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import Cropper from "react-cropper";
import axios from "axios";

interface FormData {
  description: string;
  image: FileList;
}

export default function CropUploadForm() {
  const { register, handleSubmit, watch, reset } = useForm<FormData>();
  const [imageURL, setImageURL] = useState<string | null>(null);
  const cropperRef = useRef<HTMLImageElement>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [uploaded, setUploaded] = useState<{ url: string; desc: string } | null>(
    null
  );

  const selectedFile = watch("image");

  React.useEffect(() => {
    if (selectedFile && selectedFile.length > 0) {
      const file = selectedFile[0];
      const reader = new FileReader();
      reader.onload = () => {
        setImageURL(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  }, [selectedFile]);

  const getCroppedImage = () => {
    const cropper = (cropperRef.current as any)?.cropper;
    if (cropper) {
      const canvas = cropper.getCroppedCanvas({
        width: 400,
        height: 400,
      });
      return canvas.toDataURL();
    }
    return null;
  };

  const onSubmit = async (data: FormData) => {
    const croppedBase64 = getCroppedImage();
    if (!croppedBase64) {
      alert("Bạn chưa crop ảnh");
      return;
    }

    try {
      const response = await fetch(croppedBase64);
      const blob = await response.blob();

      const formData = new FormData();
      formData.append("file", blob, "cropped.jpg");

      formData.append("upload_preset", "khanhlinh");

      const res = await axios.post(
        "https://api.cloudinary.com/v1_1/dzfvzzybz/image/upload",
        formData
      );

      setUploaded({ url: res.data.secure_url, desc: data.description });

      reset();
      setImageURL(null);
      setCroppedImage(null);
    } catch (err) {
      console.error(err);
      alert("Upload thất bại");
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: "0 auto" }}>
      <h2>Upload ảnh đã crop lên Cloudinary</h2>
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

        {imageURL && (
          <div style={{ marginBottom: 20 }}>
            <Cropper
              src={imageURL}
              style={{ height: 300, width: "100%" }}
              aspectRatio={1}
              guides={true}
              ref={cropperRef}
              cropend={() => {
                const cropped = getCroppedImage();
                if (cropped) setCroppedImage(cropped);
              }}
            />
          </div>
        )}

        {croppedImage && (
          <div style={{ marginBottom: 20 }}>
            <p>Xem trước ảnh đã crop:</p>
            <img
              src={croppedImage}
              alt="cropped"
              style={{ maxWidth: "100%", border: "1px solid #ccc" }}
            />
          </div>
        )}

        <button type="submit">Upload ảnh đã crop</button>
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
