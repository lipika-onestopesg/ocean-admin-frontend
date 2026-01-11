/* eslint-disable react/prop-types */
import { useRef, useState } from 'react';
import { Box, Typography, Button, Avatar } from '@mui/material';
import { storage } from '../../firebase';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import IconButton from '@mui/material/IconButton';
import DeleteIcon from '@mui/icons-material/Delete';

const CategoryImageUpload = ({ category, onImageUpload }) => {

    const [error, setError] = useState('');
    const inputFileRef = useRef(null);
    const userImage = category.img || '';

    const handleImageUpload = (event) => {
        const file = event.target.files[0];
        if (file) {
            if (file.size > 2 * 1024 * 1024 * 1024) { // 2MB in bytes
                setError('File size should be less than 22MB');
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
                            category.img = downloadURL;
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
        <div style={{ display: "flex", alignItems: "center", gap: "20px", marginLeft: "40px" }}>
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
            {userImage && (<div>
                <IconButton onClick={() => { onImageUpload("") }} aria-label="delete" size="small">
                    <DeleteIcon fontSize="inherit" />
                </IconButton>
            </div>)}
        </div>

    )
}

export default CategoryImageUpload