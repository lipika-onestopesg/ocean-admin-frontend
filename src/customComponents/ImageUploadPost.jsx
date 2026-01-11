/* eslint-disable react/prop-types */
import { useRef, useState } from 'react';
import { Box, Typography, Button } from '@mui/material';
import { storage } from '../firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { v4 as uuidv4 } from 'uuid';

const ImageUploadPost = ({ post, onImageUpload }) => {
    const [error, setError] = useState('');
    const inputFileRef = useRef(null);
    const userImage = post.img || '';

    const handleImageUpload = (event) => {
        const file = event.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024 * 1024) { // 2MB in bytes
                setError('File size should be less than 20MB');
            } else {
                const storageRef = ref(storage, `images/${uuidv4()}_${file.name}`);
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
                            post.img = downloadURL;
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
            
            sx={{ width: '70%', height: 600, border: '1px solid #ccc', borderRadius: '8px', overflow: 'hidden', position: 'relative', background: '#f0f0f0' }}
        >
            {userImage ? (
                <img src={userImage} alt="User Image" style={{ width: '80%', height: '80%', objectFit: 'cover' }} />
            ) : (
                <Typography variant="body2" color="textSecondary" sx={{ padding: 2 }}>
                    No image uploaded
                </Typography>
            )}
            <Button
                variant="contained"
                component="label"
                sx={{ mt: 4 }}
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

export default ImageUploadPost;