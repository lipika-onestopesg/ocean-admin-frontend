/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import { Box, Typography, Button, Avatar, IconButton, Stack } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { storage } from "@/firebase"; // adjust path to your firebase export
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { MAX_IMAGE_BYTES } from "./AdSizeSpec";

export default function AdImageUpload({ value, onChange, adType, sizeSpec, onValidityChange }) {
  const inputRef = useRef(null);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);

  // Notify parent about validity for existing images
  useEffect(() => {
    if (!value) {
      onValidityChange?.(false);
    } else {
      // Existing URL: assume valid until user re-uploads or adType changes.
      onValidityChange?.(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  // If user switches adType, require re-validation on next upload
  useEffect(() => {
    setError(""); 
  }, [adType]);

  const validateFile = async (file) => {
    // 1) size
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error(`File too large. Max 5MB allowed. Selected: ${(file.size / (1024*1024)).toFixed(2)}MB`);
    }

    // 2) dimensions (must match exact spec)
    const blobUrl = URL.createObjectURL(file);
    const dims = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight, url: blobUrl });
      img.onerror = () => reject(new Error("Invalid image file"));
      img.src = blobUrl;
    });

    const { w, h } = dims;
    URL.revokeObjectURL(dims.url);

    console.log((w / h))
    console.log((sizeSpec.width/ sizeSpec.height))

    if (Math.floor(w / h) !== (sizeSpec.width/ sizeSpec.height)) {
      throw new Error(
        `Invalid dimensions. Required ${sizeSpec.width}×${sizeSpec.height} (${sizeSpec.label}). Got ${w}×${h}.`
      );
    }
  };

  const onFile = async (e) => {
    setError("");
    setProgress(0);
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      await validateFile(file); // throws on failure
      onValidityChange?.(true);

      // Upload
      const storageRef = ref(storage, `ads/${adType}/${Date.now()}_${file.name}`);
      const task = uploadBytesResumable(storageRef, file);
      task.on("state_changed",
        (snap) => setProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100)),
        (err) => {
          console.error(err);
          setError("Upload failed");
          onValidityChange?.(false);
        },
        async () => {
          const url = await getDownloadURL(task.snapshot.ref);
          onChange(url);
          setError("");
          setProgress(100);
          if (inputRef.current) inputRef.current.value = null;
        }
      );
    } catch (err) {
      setError(err.message || "Validation failed");
      onValidityChange?.(false);
      if (inputRef.current) inputRef.current.value = null;
    }
  };

  const clear = () => {
    onChange("");
    setError("");
    setProgress(0);
    onValidityChange?.(false);
    if (inputRef.current) inputRef.current.value = null;
  };

  return (
    <Stack spacing={1}>
      <Typography variant="subtitle2">Ad Image*</Typography>

      {/* Visual preview box sized to aspect (CSS only, not exact pixels) */}
      <Box display="flex" alignItems="center" gap={2}>
        <Box
          sx={{
            width: 360,
            height: Math.round((360 * sizeSpec.height) / sizeSpec.width),
            border: "1px solid #ddd",
            borderRadius: 1,
            overflow: "hidden",
            position: "relative",
            bgcolor: "#fff"
          }}
          title={`Preview: ${sizeSpec.label}`}
        >
          {value ? (
            <Avatar variant="square" src={value} alt="Ad Image" sx={{ width: "100%", height: "100%" }} />
          ) : (
            <Button component="label" sx={{ width: "100%", height: "100%" }}>
              Upload ({sizeSpec.label})
              <input type="file" hidden accept="image/*" ref={inputRef} onChange={onFile} />
            </Button>
          )}
        </Box>

        <Stack spacing={0.5}>
          <Typography variant="body2">
            Required: <strong>{sizeSpec.label}</strong>
          </Typography>
          <Typography variant="body2">Max file size: <strong>5MB</strong></Typography>
          <Typography variant="caption" color="text.secondary">
            TIP: Export exact pixels from your design tool. Sidebar is square; Banner/Inline are wide.
          </Typography>
          {!!value && (
            <Stack direction="row" spacing={1} alignItems="center">
              <Button variant="outlined" size="small" component="label">
                Replace
                <input type="file" hidden accept="image/*" ref={inputRef} onChange={onFile} />
              </Button>
              <IconButton onClick={clear} size="small" title="Remove image"><DeleteIcon fontSize="small" /></IconButton>
            </Stack>
          )}
          {progress > 0 && progress < 100 && (
            <Typography variant="caption">Uploading… {progress}%</Typography>
          )}
          {error && <Typography variant="caption" color="error">{error}</Typography>}
        </Stack>
      </Box>
    </Stack>
  );
}
