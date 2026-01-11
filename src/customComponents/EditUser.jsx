import "./editUser.css";
import { useParams, useHistory } from "react-router-dom";
import { TextField, Button, Container, Typography, Box, Checkbox, FormControlLabel } from "@mui/material";
import { axiosToken } from "@/lib/utils";
import { useEffect, useState } from "react";
import "react-quill/dist/quill.snow.css";
import LoadingButton from "@mui/lab/LoadingButton";
import { Skeleton } from "@/components/ui/skeleton";
import ImageUpload from "./ImageUpload";

const EditUser = () => {
    const { id } = useParams();
    const history = useHistory();

    const [user, setUser] = useState({
        name: "",
        username: "",
        img: "",
        email: "",
        isAdmin: false,
        isSuperAdmin: false,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [btnLoader, setBtnLoader] = useState(false);

    useEffect(() => {

        if (id) {
            const fetchUser = async () => {
                try {
                    const response = await axiosToken.get(
                        `/users/${id}`
                    );
                    setUser(response.data);
                } catch (err) {
                    setError("Error fetching user");
                } finally {
                    setLoading(false);
                }
            };

            fetchUser();
        } else {
            // Creating a new user
            setLoading(false);
        }

    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setUser({ ...user, [name]: value });
    };
    const handleCheckboxChange = (e) => {
        const { name, checked } = e.target;
        setUser({ ...user, [name]: checked });
    };

    const handleImageUpload = (imageUrl) => {
        setUser({ ...user, img: imageUrl });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const creatingUser = JSON.parse(localStorage.getItem("userInfo"));
        console.log(user);
        try {
            setBtnLoader(true);
            setError("");
            if (id) {
                if(user.newPassword !== user.confirmPassword){
                   setError("New Passwords and confirm password does not match!")
                    setBtnLoader(false);
                    return
                }
                await axiosToken.put(
                    `/users/update-user/${id}`,
                    {
                        prevPassword: user.prevPassword,
                        newPassword: user.newPassword,
                        name: user.name.trim()
                    },
                    {
                        headers: { authorization: "Bearer " + creatingUser.accessToken },
                    }
                );
                
            } else {
                // Create a new user
                const reqData = { ...user,password: user.password.trim(), name: user.name.trim(), username: user.username.trim() };
                await axiosToken.post(
                    "/users/register",
                    reqData,
                    {
                        headers: { authorization: "Bearer " + creatingUser.accessToken },
                    }
                );
            }
            setBtnLoader(false);
            //console.log("completed", user);
            history.push("/users");
        } catch (err) {
            console.log(err);
            if(err.response.data){
                setError(err.response.data);
            }else{
                setError("Error saving user");
            }
            setBtnLoader(false);
        }
    };

    if (loading) {
        return (
            <>
                <Container className="editUserContainer" maxWidth="lg">
                    <div className="flex flex-col ml-50 space-y-3">
                        <Skeleton className="h-[30px] w-full rounded-xl" />
                        <div className="space-y-2">
                            <Skeleton className="h-[150px] w-full" />
                            <Skeleton className="h-[100px] w-full" />
                        </div>
                    </div>
                </Container>
            </>
        );
    }
    return (
        <div className="editUserContainer">
            <Container maxWidth="lg">
            
                <Typography variant="h4" component="h1" gutterBottom>
                    {id ? "Edit User" : "Create User"}
                </Typography>
                {id && <div style={{ textAlign: 'left' , marginBottom: '20px'}}>
            <Button
              variant="outlined"
              color="secondary"
              onClick={() => window.history.back()}
            >
              Back to list
            </Button>
          </div>} 
                <Box component="form" onSubmit={handleSubmit} noValidate>
                    <TextField
                        margin="normal"
                        fullWidth
                        label="Name"
                        name="name"
                        value={user.name}
                        onChange={handleChange}
                        required
                    />
                    <TextField
                        margin="normal"
                        fullWidth
                        label="Userame"
                        disabled={id ? true : false}
                        name="username"
                        value={user.username}
                        onChange={handleChange}
                        required
                    />
                    {id ?<> <TextField
                        margin="normal"
                        fullWidth
                        type="password"
                        label="previous password"
                        name="prevPassword"
                        onChange={handleChange}
                        required
                    /> 
                    <TextField
                        margin="normal"
                        fullWidth
                        type="password"
                        label="New password"
                        name="newPassword"
                        onChange={handleChange}
                        required
                    /> 
                    <TextField
                        margin="normal"
                        fullWidth
                        type="password"
                        label="Confirm password"
                        name="confirmPassword"
                        onChange={handleChange}
                        required
                    /> 
                    </>: <TextField
                        margin="normal"
                        fullWidth
                        type="password"
                        label="password"
                        name="password"
                        onChange={handleChange}
                        required
                    />}
                    <TextField
                        margin="normal"
                        fullWidth
                        label="email"
                        name="email"
                        disabled={id ? true : false}
                        value={user.email}
                        onChange={handleChange}
                        required
                    />
                    <div style={{ margin: "20px 0px" }}>
                        <ImageUpload user={user.img} onImageUpload={handleImageUpload} />
                        <Box style={{ margin: "20px 0px" }}>
                            {user.img && <p style={{ padding: "10px 20px", border: "1px solid black" }}>Image URL: {user.img}</p>}
                        </Box>
                    </div>
                    <Box style={{ margin: "20px 0px" }}>
                        <FormControlLabel
                            label="Admin"
                            name="isAdmin"
                            disabled={id ? true : false}
                            control={<Checkbox
                                checked={user.isAdmin}
                                onChange={handleCheckboxChange}
                                inputProps={{ 'aria-label': 'controlled' }}
                            />}
                        />
                    </Box>
                    <Box style={{ margin: "20px 0px" }}>
                        <FormControlLabel
                            label="Super Admin"
                            name="isSuperAdmin"
                            disabled={id ? true : false}
                            control={<Checkbox
                                checked={user.isSuperAdmin}
                                onChange={handleCheckboxChange}
                                inputProps={{ 'aria-label': 'controlled' }}
                            />}
                        />
                    </Box>
                    <div className="flex align-center justify-center mt-10">
                    {!!error && <Typography className="mt-50" color="error">{error}</Typography>}
                </div>
                   
                    {btnLoader ? (
                        <LoadingButton className="w-full h-[40px]" loading variant="outlined">
                            Submit
                        </LoadingButton>
                    ) : (
                        <Button type="submit" fullWidth variant="contained" color="primary">
                            {id ? "Update User" : "Create User"}
                        </Button>
                    )}
                </Box>
            </Container>
        </div>
    );
};

export default EditUser;
