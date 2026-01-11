/* eslint-disable react/prop-types */
import { useRef, useState } from 'react';
import { Box, Typography, Button } from '@mui/material';
import { storage } from '../../firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';

const ImageUploadEvent = ({ event, onImageUpload }) => {
    const [error, setError] = useState('');
    const inputFileRef = useRef(null);
    const userImage = event.img || '';

    const handleImageUpload = (event) => {
        const file = event.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024 * 1024) { // 2MB in bytes
                setError('File size should be less than 20MB');
            } else {
                const storageRef = ref(storage, `images/${file.name}`);
                const uploadTask = uploadBytesResumable(storageRef, file);

                uploadTask.on('state_changed',
                    (snapshot) => {
                        console.log(snapshot);
                    },
                    (error) => {
                        console.log(error)
                        setError('Failed to upload image');
                    },
                    () => {
                        getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
                            event.img = downloadURL;
                            onImageUpload(downloadURL);
                            setError('');
                            inputFileRef.current.value = null;
                        });
                    }
                );
            }
        }
    };

    return (
        <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            sx={{ width: 600, height: 600, border: '1px solid #ccc', borderRadius: '8px', overflow: 'hidden', position: 'relative', background: '#f0f0f0' }}
        >
            {userImage ? (
                <img src={userImage} alt="User Image" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
                <Typography variant="body2" color="textSecondary" sx={{ padding: 2 }}>
                    No image uploaded
                </Typography>
            )}
            <Button
                variant="contained"
                component="label"
                sx={{ mt: 2 }}
            >
                {userImage ? 'Change Image' : 'Upload Image'}
                <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={handleImageUpload}
                    ref={inputFileRef}
                />
            </Button>
            {error && (
                <Typography variant="caption" color="error" sx={{ mt: 1 }}>
                    {error}
                </Typography>
            )}
        </Box>
    );
};

export default ImageUploadEvent;