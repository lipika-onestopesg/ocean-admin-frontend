import { useParams, useHistory } from "react-router-dom";
import { 
  TextField, 
  Button, 
  Container, 
  Typography, 
  Box,
  Checkbox,
  FormControlLabel,
  Divider
} from "@mui/material";
import { axiosToken } from "@/lib/utils";
import { useEffect, useState } from "react";
import LoadingButton from "@mui/lab/LoadingButton";
import { Skeleton } from "@/components/ui/skeleton";
import Autocomplete from "@mui/material/Autocomplete";
import ImageUploadPost from "./ImageUploadPost";
import ImageUpload from "./ImageUpload";
import EditorComponent  from "@/components/custom/EditorComponent";
import "./editPost.css"

const EditPost = () => {
    const { id } = useParams();
    const history = useHistory();

    const [post, setPost] = useState({
        title: "",
        desc: "",
        img: "",
        catSlugs: [],
        overview: "",
        isThoughtLeadershipPiece: false,
        showAds: true,
        maxAds: undefined,
    });
    
    const [externalProfile, setExternalProfile] = useState({
        name: "",
        desc: "",
        imgUrl: "",
        designation: "",
        company: "",
        linkedIn: ""
    });
    
    const [categorys, setCategorys] = useState([]);
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [loadingCategorys, setLoadingCategorys] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [btnLoader, setBtnLoader] = useState(false);

    useEffect(() => {
        const fetchCategorys = async () => {
            try {
                setError(false);
                setLoadingCategorys(true);
                const res = await axiosToken.get("/categorys");
                setCategorys(res.data.map(c => c.slug));
                setLoadingCategorys(false);
            } catch (err) {
                console.error(err);
                setError("Error fetching Categories");
                setLoadingCategorys(false);
            }
        };

        if (id) {
            const fetchPost = async () => {
                try {
                    const response = await axiosToken.get(`/posts/${id}`);
                    const postData = { 
                        ...response.data, 
                        catSlugs: response.data.categories,
                        desc: response.data.desc || ""
                    };
                    setPost(postData);
                    setSelectedCategories(response.data.categories);
                    
                    // If this is a thought leadership piece, load external profile data
                    if (response.data.isThoughtLeadershipPiece && response.data.externalProfile) {
                        setExternalProfile(response.data.externalProfile);
                    }
                } catch (err) {
                    setError("Error fetching post");
                } finally {
                    setLoading(false);
                }
            };

            fetchPost();
            fetchCategorys();
        } else {
            fetchCategorys();
            setLoading(false);
        }
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setPost(prev => ({ ...prev, [name]: value }));
    };

    const handleCheckboxChange = (e) => {
        const { name, checked } = e.target;
        setPost(prev => ({ ...prev, [name]: checked }));
    };

    const handleshowAdsCheckboxChange = (e) => {
        const { checked } = e.target;

        setPost(prev => ({
            ...prev,
            showAds: checked,
            // do NOT touch maxAds here
        }));
    };

    const handleExternalProfileChange = (e) => {
        const { name, value } = e.target;
        setExternalProfile(prev => ({ ...prev, [name]: value }));
    };

    const handleAutocompleteChange = (event, value) => {
        setSelectedCategories([...value]);
    };

    const handleDescChange = (newContent) => {
        setPost(prev => ({ ...prev, desc: newContent }));
    };

    const handleImageUpload = (imageUrl) => {
        setPost(prev => ({ ...prev, img: imageUrl }));
    };

    const handleExternalImageUpload = (imageUrl) => {
        setExternalProfile(prev => ({ ...prev, imgUrl: imageUrl }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const user = JSON.parse(localStorage.getItem("userInfo"));
        
        try {
            setBtnLoader(true);
            setError("");
            
            if (selectedCategories.includes("featured") && (!post.overview || post.overview.length < 100 || post.overview.length > 400)) {
                setError("Please write overview between 100 to 400 characters");
                setBtnLoader(false);
                return;
            }

            const postData = {
                ...post,
                title: post.title.trim(),
                overview: selectedCategories.includes("featured") && post.overview 
                    ? post.overview 
                    : undefined,
                username: user.username,
                catSlugs: selectedCategories,
                // Include external profile data if it's a thought leadership piece
                externalProfile: post.isThoughtLeadershipPiece ? externalProfile : null
            };

            if (id) {
                await axiosToken.put(`/posts/update-post/${id}`, postData, {
                    headers: { authorization: "Bearer " + user.accessToken },
                });
            } else {
                postData.slug = `${post.title.trim().toLowerCase()
                    .replace(/[^a-z0-9-]/g, ' ')
                    .replace(/^-+|-+$/g, ' ')
                    .replace(/\s+/g, '-')}-${Date.now()}`;
                
                await axiosToken.post("/posts/create-post", postData, {
                    headers: { authorization: "Bearer " + user.accessToken },
                });
            }
            
            history.push("/posts");
        } catch (err) {
            setError(err.response?.data?.error || "Error saving post");
            console.error(err);
        } finally {
            setBtnLoader(false);
        }
    };

    if (loading) {
        return (
            <Container className="editPostContainer" maxWidth="lg">
                <div className="flex flex-col ml-50 space-y-3">
                    <Skeleton className="h-[30px] w-full rounded-xl" />
                    <div className="space-y-2">
                        <Skeleton className="h-[150px] w-full" />
                        <Skeleton className="h-[100px] w-full" />
                    </div>
                </div>
            </Container>
        );
    }

    return (
        <div className="editPostContainer">
            <Container display="flex" alignItems="center" justifyContent="center" maxWidth="lg">
                <Typography variant="h4" component="h1" gutterBottom>
                    {id ? "Edit Post" : "Create Post"}
                </Typography>
                <Box component="form" onSubmit={handleSubmit} noValidate>
                    <TextField
                        margin="normal"
                        fullWidth
                        label="Title"
                        name="title"
                        value={post.title}
                        onChange={handleChange}
                        required
                    />
                    
                    {selectedCategories.includes("featured") && (
                        <>
                            <Typography variant="h6" gutterBottom>
                                Overview
                            </Typography>
                            <Typography variant="body2" color="error" gutterBottom>
                                (Required for featured posts - between 100 to 200 characters)
                            </Typography>
                            <TextField
                                fullWidth
                                multiline
                                rows={4}
                                name="overview"
                                value={post.overview || ""}
                                onChange={handleChange}
                                margin="normal"
                                required={selectedCategories.includes("featured")}
                            />
                        </>
                    )}
                    
                    <EditorComponent
                        label="Description" 
                        onChange={handleDescChange} 
                        value={post.desc} 
                    />
                    
                    <Box my={3} display="flex" flexDirection="column" alignItems="center" justifyContent="center"> 
                        <ImageUploadPost 
                            post={post} 
                            onImageUpload={handleImageUpload} 
                        />
                        {post.img && (
                            <Box mt={2} p={2} border={1} borderRadius={1} sx={{ width: '70%'}}>
                                <Typography variant="body2">
                                    Featured Image URL: {post.img}
                                </Typography>
                            </Box>
                        )}
                    </Box>

                    <Box style={{ margin: "20px 0px" , display: "flex", gap: "20px"}}>
                        <FormControlLabel
                            label="Show Ads in this post"
                            name="showAds"
                            control={
                                <Checkbox
                                    checked={post.showAds}
                                    onChange={handleshowAdsCheckboxChange}
                                    inputProps={{ 'aria-label': 'showads' }}
                                />
                            }
                        />
                    {post.showAds && (
                    <TextField
                        margin="normal"
                        sx={{width: "400px"}}
                        type="number"
                        label="Maximum Ads (optional)"
                        name="maxAds"
                        value={post.maxAds ?? ""}
                        onChange={(e) => {
                            const value = e.target.value;
                            setPost(prev => ({
                                ...prev,
                                maxAds: value === "" ? undefined : Number(value),
                                showAds: true, // force true if user interacts
                            }));
                        }}
                        inputProps={{ min: 1 }}
                    />
                    )}
                    </Box>

                    

                    {/* Thought Leadership Section */}
                    <Divider sx={{ my: 3 }} />
                    
                    <Box style={{ margin: "20px 0px" }}>
                        <FormControlLabel
                            label="Is this a thought leadership piece?"
                            name="isThoughtLeadershipPiece"
                            control={
                                <Checkbox
                                disabled={id}
                                    checked={post.isThoughtLeadershipPiece}
                                    onChange={handleCheckboxChange}
                                    inputProps={{ 'aria-label': 'thought-leadership' }}
                                />
                            }
                        />
                    </Box>
                    
                    {post.isThoughtLeadershipPiece && (
                        <Box sx={{ p: 2, border: '1px solid #ddd', borderRadius: 1, mb: 2 }}>
                            <Typography variant="h6" gutterBottom>
                                External Author Profile Information
                            </Typography>
                            
                            <TextField
                                margin="normal"
                                fullWidth
                                label="Author Name"
                                name="name"
                                value={externalProfile.name}
                                onChange={handleExternalProfileChange}
                                required
                            />
                            
                            <TextField
                                margin="normal"
                                fullWidth
                                label="Author Description"
                                name="desc"
                                value={externalProfile.desc}
                                onChange={handleExternalProfileChange}
                                multiline
                                rows={3}
                                required
                            />
                            
                            <Box my={3} display="flex" flexDirection="column" alignItems="center" justifyContent="center"> 
                                <Typography variant="body2" gutterBottom>
                                    Author Profile Image
                                </Typography>
                                <ImageUpload 
                                    user={externalProfile.imgUrl} 
                                    onImageUpload={handleExternalImageUpload} 
                                />
                                {externalProfile.imgUrl && (
                                    <Box mt={2} p={2} border={1} borderRadius={1} sx={{ width: '70%'}}>
                                        <Typography variant="body2">
                                            Author Image URL: {externalProfile.imgUrl}
                                        </Typography>
                                    </Box>
                                )}
                            </Box>
                            
                            <TextField
                                margin="normal"
                                fullWidth
                                label="Designation"
                                name="designation"
                                value={externalProfile.designation}
                                onChange={handleExternalProfileChange}
                            />
                            
                            <TextField
                                margin="normal"
                                fullWidth
                                label="Company"
                                name="company"
                                value={externalProfile.company}
                                onChange={handleExternalProfileChange}
                            />
                            
                            <TextField
                                margin="normal"
                                fullWidth
                                label="LinkedIn Profile URL"
                                name="linkedIn"
                                value={externalProfile.linkedIn}
                                onChange={handleExternalProfileChange}
                            />
                        </Box>
                    )}

                    

                    {loadingCategorys ? (
                        <Skeleton className="h-[100px] w-full" />
                    ) : (
                        <Autocomplete
                            multiple
                            options={categorys}
                            value={selectedCategories}
                            onChange={handleAutocompleteChange}
                            renderInput={(params) => (
                                <TextField 
                                    {...params} 
                                    label="Select categories" 
                                    margin="normal" 
                                />
                            )}
                            fullWidth
                        />
                    )}

                    <Box mt={3}>
                        {btnLoader ? (
                            <LoadingButton 
                                fullWidth 
                                loading 
                                variant="outlined"
                                size="large"
                            >
                                Submit
                            </LoadingButton>
                        ) : (
                            <Button 
                                type="submit" 
                                fullWidth 
                                variant="contained" 
                                color="primary"
                                size="large"
                            >
                                {id ? "Update Post" : "Create Post"}
                            </Button>
                        )}
                    </Box>
                </Box>
            </Container>

            {error && (
                <Container>
                    <Box mt={3} textAlign="center">
                        <Typography color="error">{error}</Typography>
                    </Box>
                </Container>
            )}
        </div>
    );
};

export default EditPost;