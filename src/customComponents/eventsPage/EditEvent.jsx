import "./editEvent.css";
import { useParams, useHistory } from "react-router-dom";
import { TextField, Button, Container, Typography, Box, FormControlLabel, Checkbox, FormControl } from "@mui/material";
import { axiosToken } from "@/lib/utils";
import { useEffect, useState } from "react";
import LoadingButton from "@mui/lab/LoadingButton";
import { Skeleton } from "@/components/ui/skeleton";
import { LocalizationProvider, DatePicker } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from "dayjs";
import ImageUploadEvent from "./ImageUploadEvent";
import CountrySelector from "./CountrySelector";
import ParentComponent from "@/components/custom/htmlEditor";



const EditEvent = () => {
    const { id } = useParams();
    const history = useHistory();

    const [event, setEvent] = useState({
        name: "",
        desc: "",
        img: "",
        location: '',
        startDate: null,
        endDate: null,
        organizedBy: '',
        isFeatured: false,
        isPaid: false,
    });
    const [eventCountries, setEventCountries] = useState([]);
    const [selectedEventCountry, setSelectedEventCountry] = useState(null);
    const [loadingEventCountries, setLoadingEventCountries] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [btnLoader, setBtnLoader] = useState(false);

    useEffect(() => {
        const fetchEventCountries = async () => {
            try {
                setError(false);
                setLoadingEventCountries(true);
                const res = await axiosToken.get("/eventCountries");
                console.log(res);
                setEventCountries(res.data.map(c => c.name));
                setLoadingEventCountries(false);
            } catch (err) {
                console.log(err);
                err.response && console.log(err.response.data);
                setError(true);
                setLoadingEventCountries(false);
            }
        };
        if (id) {
            const fetchEvent = async () => {
                try {
                    const response = await axiosToken.get(
                        `/events/${id}`
                    );
                    setEvent({ ...response.data, startDate: dayjs(response.data.startDate), endDate: dayjs(response.data.endDate) });
                    setSelectedEventCountry(response.data.country);
                } catch (err) {
                    setError("Error fetching event");
                } finally {
                    setLoading(false);
                }
            };

            fetchEvent();
            fetchEventCountries();
        } else {
            // Creating a new event
            fetchEventCountries();
            setLoading(false);
        }

    }, [id]);

    useEffect(() => {
        //console.log(selectedEducator);
    }, [selectedEventCountry])

    const handleChange = (e) => {
        const { name, value } = e.target;
        setEvent(prevEvent => ({ ...prevEvent, [name]: value }));
    };

    const handleCheckboxChange = (e) => {
        const { name, checked } = e.target;
        setEvent(prevEvent => ({ ...prevEvent, [name]: checked }));
    };

    const handleStartDateChange = (date) => {
        setEvent(prevEvent => ({ ...prevEvent, startDate: date.format('YYYY-MM-DD') }));
    };

    const handleEndDateChange = (date) => {
        setEvent(prevEvent => ({ ...prevEvent, endDate: date.format('YYYY-MM-DD') }));
    };

    const handleAutocompleteChange = (event, value) => {
        setSelectedEventCountry(value);
    };

    const handleCreateCountry = (newCountry) => {
        setEventCountries(prevCountries => ([...prevCountries, newCountry]));
        setSelectedEventCountry(newCountry);
    };

    const handleDescChange = (value) => {
        setEvent(prevEvent => ({ ...prevEvent, desc: value }));
    };

    const handleImageUpload = (imageUrl) => {
        setEvent(prevEvent => ({ ...prevEvent, img: imageUrl }));
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        const user = JSON.parse(localStorage.getItem("userInfo"));
        try {
            setBtnLoader(true);
            setError("");
            if (id) {
                // Update the event
                await axiosToken.put(
                    `/events/update-event/${id}`,
                    {
                        ...event,
                        name: event.name.trim(),
                        slug: event.name.trim().toLowerCase().replace(/\s+/g, ' ').split(" ").join("-"),
                        username: user.username,
                        country: selectedEventCountry
                    },
                    {
                        headers: { authorization: "Bearer " + user.accessToken },
                    }
                );
            } else {
                // Create a new event
                await axiosToken.post(
                    "/events/create-event",
                    {
                        ...event,
                        name: event.name.trim(),
                        slug: event.name.trim().toLowerCase().replace(/\s+/g, ' ').split(" ").join("-"),
                        username: user.username,
                        country: selectedEventCountry
                    },
                    {
                        headers: { authorization: "Bearer " + user.accessToken },
                    }
                );
            }
            setBtnLoader(false);
            console.log("completed", event);
            history.push("/events");
        } catch (err) {
            setError("Error saving event");
            setBtnLoader(false);
        }
    };

    if (loading) {
        return (
            <>
                <Container className="editEventContainer" maxWidth="lg">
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
        <div className="editEventContainer">
            <Container maxWidth="lg">
                <Typography variant="h4" component="h1" gutterBottom>
                    {id ? "Edit Event" : "Create Event"}
                </Typography>
                {/* <Typography variant="h6" component="h6" color="red" gutterBottom>
                    {id ? "" : "Please Create Educator first by going to Educators Tab If you dont find new Event Educator in the dropdown!"}
                </Typography> */}
                <Box component="form" onSubmit={handleSubmit} noValidate>
                    <TextField
                        margin="normal"
                        fullWidth
                        label="name"
                        name="name"
                        value={event.name}
                        onChange={handleChange}
                        required
                    />
                    <TextField
                        fullWidth
                        label="Event Link"
                        name="link"
                        value={event.link}
                        onChange={handleChange}
                        required
                    />
                    <TextField
                        style={{ marginTop: "10px" }}
                        fullWidth
                        label="Organized By"
                        name="organizedBy"
                        value={event.organizedBy}
                        onChange={handleChange}
                        required
                    />
                    <div style={{ margin: "20px 0px" }}>
                        <ImageUploadEvent event={event} onImageUpload={handleImageUpload} />
                        {/* <Box style={{ margin: "20px 0px" }}>
                            {event.img && <p style={{ padding: "10px 20px", border: "1px solid black" }}>Image URL: {event.img}</p>}
                        </Box> */}
                    </div>
                    <ParentComponent label={"Description"} value={event.desc} onChange={handleDescChange} />

                    <FormControl fullWidth margin="normal">
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker
                                label="Event Start Date*"
                                name="startDate"
                                value={event.startDate ? dayjs(event.startDate) : null}
                                onChange={handleStartDateChange}
                                renderInput={(params) => <TextField {...params} />}
                            />
                        </LocalizationProvider>
                    </FormControl>

                    <FormControl fullWidth margin="normal">
                        <LocalizationProvider dateAdapter={AdapterDayjs}>
                            <DatePicker
                                label="Event End Date"
                                name="endDate"
                                value={event.endDate ? dayjs(event.endDate) : null}
                                onChange={handleEndDateChange}
                                renderInput={(params) => <TextField {...params} />}
                            />
                        </LocalizationProvider>
                    </FormControl>

                    <FormControlLabel
                        control={
                            <Checkbox
                                name="isFeatured"
                                checked={event.isFeatured}
                                onChange={handleCheckboxChange}
                            />
                        }
                        label="Featured"
                    />

                    <FormControlLabel
                        control={
                            <Checkbox
                                name="isPaid"
                                checked={event.isPaid}
                                onChange={handleCheckboxChange}
                            />
                        }
                        label="Paid"
                    />


                    <TextField
                        margin="normal"
                        fullWidth
                        label="location"
                        name="location"
                        value={event.location}
                        onChange={handleChange}
                        required
                    />
                    {loadingEventCountries ? (
                        <>
                            <Skeleton className="h-[100px] w-full" />
                        </>
                    ) : (
                        <CountrySelector
                            eventCountries={eventCountries}
                            selectedEventCountry={selectedEventCountry}
                            handleAutocompleteChange={handleAutocompleteChange}
                            handleCreateCountry={handleCreateCountry}
                        />
                    )}

                    {btnLoader ? (
                        <LoadingButton className="w-full h-[40px]" loading variant="outlined">
                            Submit
                        </LoadingButton>
                    ) : (
                        <Button type="submit" fullWidth variant="contained" color="primary">
                            {id ? "Update Event" : "Create Event"}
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

export default EditEvent;
