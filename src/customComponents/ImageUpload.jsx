/* eslint-disable react/prop-types */
import { useRef, useState } from 'react';
import { Box, Typography, Button, Avatar } from '@mui/material';
import { storage } from '../firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';

const ImageUpload = ({ user, onImageUpload }) => {
    const [error, setError] = useState('');
    const inputFileRef = useRef(null);
    const userImage = user || '';

    const handleImageUpload = (event) => {
        const file = event.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024) { // 2MB in bytes
                setError('File size should be less than 2MB');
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
                            user = downloadURL;
                            onImageUpload(downloadURL);
                            setError('');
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
            sx={{ width: 100, height: 100, border: '1px solid #ccc', borderRadius: '50%', overflow: 'hidden', position: 'relative' }}
        >
            {userImage ? (
                <Avatar src={userImage} alt="User Image" sx={{ width: '100%', height: '100%' }} />
            ) : (
                <Button
                    component="label"
                    sx={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                >
                    Upload
                    <input
                        type="file"
                        hidden
                        accept="image/*"
                        onChange={handleImageUpload}
                        ref={inputFileRef}
                    />
                </Button>
            )}
            {error && (
                <Typography variant="caption" color="error" sx={{ position: 'absolute', bottom: -20 }}>
                    {error}
                </Typography>
            )}
        </Box>
    );
};

export default ImageUpload;