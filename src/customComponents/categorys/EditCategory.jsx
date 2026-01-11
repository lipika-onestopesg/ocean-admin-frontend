import "./editCategory.css";
import { useParams, useHistory } from "react-router-dom";
import { TextField, Button, Container, Typography, Box } from "@mui/material";
import { axiosToken } from "@/lib/utils";
import { useEffect, useState } from "react";
import "react-quill/dist/quill.snow.css";
import LoadingButton from "@mui/lab/LoadingButton";
import { Skeleton } from "@/components/ui/skeleton";
import CategoryImageUpload from "./CategorysImageUpload";

const EditCategory = () => {
    const { id } = useParams();
    const history = useHistory();

    const [category, setCategory] = useState({
        title: "",
    });

    const [loading, setLoading] = useState(true);
    const [btnLoader, setBtnLoader] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (id) {
            const fetchCategory = async () => {
                try {
                    const response = await axiosToken.get(
                        `/categorys/${id}`
                    );
                    setCategory(response.data);
                } catch (err) {
                    setError("Error fetching category");
                } finally {
                    setLoading(false);
                }
            };
            fetchCategory();
        } else {
            setLoading(false);
        }

    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setCategory({ ...category, [name]: value });
    };
    const handleImageUpload = (imageUrl) => {
        setCategory({ ...category, img: imageUrl });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const user = JSON.parse(localStorage.getItem("userInfo"));
        try {
            setBtnLoader(true);
            setError("");
            if (id) {
                // Update the category
                await axiosToken.put(
                    `/categorys/update-category/${id}`,
                    {
                        ...category,
                        title: category.title.trim(),
                        slug: category.title.trim().replace(/\s+/g, ' ').toLowerCase(),
                        username: user.username,
                    },
                    {
                        headers: { authorization: "Bearer " + user.accessToken },
                    }
                );
            } else {
                // Create a new category
                await axiosToken.post(
                    "/categorys/create-category",
                    { ...category, title: category.title.trim(), slug: category.title.trim().replace(/\s+/g, ' ').toLowerCase(), username: user.username },
                    {
                        headers: { authorization: "Bearer " + user.accessToken },
                    }
                );
            }
            setBtnLoader(false);
            console.log("completed", category);
            history.push("/categorys");
        } catch (err) {
            console.log(err);
            setError("Error saving category");
            setBtnLoader(false);
        }
    };

    if (loading) {
        return (
            <>
                <Container className="editCategoryContainer" maxWidth="lg">
                    <div className="flex flex-col ml-50 space-y-3">
                        <Skeleton className="h-[30px] w-full rounded-xl" />
                    </div>
                </Container>
            </>
        );
    }
    return (
        <div className="editCategoryContainer">
            <Container maxWidth="lg">
                <Typography variant="h4" component="h1" gutterBottom>
                    {id ? "Edit Category" : "Create Category"}
                </Typography>
                <Box component="form" onSubmit={handleSubmit} noValidate>
                    <TextField
                        margin="normal"
                        fullWidth
                        label="Title"
                        name="title"
                        value={category.title}
                        onChange={handleChange}
                        required
                    />
                    <div style={{ margin: "20px 0px" }}>
                        <CategoryImageUpload
                            category={category}
                            onImageUpload={handleImageUpload}
                        />
                    </div>
                    {btnLoader ? (
                        <LoadingButton className="w-full h-[40px]" loading variant="outlined">
                            Submit
                        </LoadingButton>
                    ) : (
                        <Button type="submit" fullWidth variant="contained" color="primary">
                            {id ? "Update Category" : "Create Category"}
                        </Button>
                    )}
                </Box>
            </Container>
            <Container>
                <div className="flex align-center justify-center mt-10">
                    {error && <Typography className="mt-50" color="error">{error}</Typography>}
                </div>
            </Container>
        </div>
    );
};

export default EditCategory;
