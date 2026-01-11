import { useEffect, useState } from "react";
import "./events.css";
import { DataGrid } from '@mui/x-data-grid';
import Button from '@mui/material/Button';
import { Link } from "react-router-dom";
import DeleteIcon from '@mui/icons-material/Delete';
import { axiosToken } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import AnalyticsButton from "../AnalyticsButton"


const Events = () => {

    const [events, setEvents] = useState([

    ]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const fetchEvents = async () => {
        try {
            setError(false);
            setLoading(true);
            const res = await axiosToken.get("/events");
            console.log(res)
            setEvents(res.data);
            setLoading(false);
        } catch (err) {
            console.log(err)
            err.response && console.log(err.response.data);
            setError(true);
            setLoading(false)
        }
    }

    useEffect(() => {

        fetchEvents();
    }, []);

    const deleteEvent = async (id) => {
        const user = JSON.parse(localStorage.getItem("userInfo"));
        try {
            const res = await axiosToken.delete(`/events/delete-event/${id}`, {
                headers: { authorization: "Bearer " + user.accessToken },
            });
            return res;
        } catch (err) {
            console.log(err)
            err.response && console.log(err.response.data);
            throw err;
        }
    };

    const handleDelete = async (id) => {
        try {
            const res = await deleteEvent(id);
            if (res.status === 204) {
                // Refetch the events after successful deletion
                fetchEvents();
            }
        } catch (err) {
            console.log(err);

        }

    }

    const columns = [
        { field: 'createdAt', headerName: 'Created On', width: 120, valueGetter: (value) => `${value.split("T")[0]}` },
        { field: 'slug', headerName: 'unique slug', width: 120 },
        { field: 'name', headerName: 'name', width: 200 },
        { field: 'location', headerName: 'Location', width: 100 },
        { field: 'startDate', headerName: 'Start Date', width: 120, valueGetter: (value) => `${value.split("T")[0]}` },
        { field: 'views', headerName: 'Views', width: 80 },
        { field: 'isFeatured', headerName: 'is Featured', width: 100 },
        { field: 'username', headerName: 'Created by', width: 100 },
        {
            field: 'action',
            headerName: 'Action',
            width: 200,
            renderCell: (params) => {
                return (
                    <div className="userListBtn">
                        <Link
                            style={{ textDecoration: 'none' }}
                            to={"/events/" + params.row.id}
                        >
                            <Button
                                className="btnuserListEdit"
                                variant="outlined"
                                color="primary"
                                size="small"
                            >
                                Edit
                            </Button>
                        </Link>
                        
                        <AnalyticsButton entityId={params.row.id} entityType={"event"} createdOn={params.row.createdAt}/>

                        <Button
                            variant="contained"
                            color="secondary"
                            className=""
                            size="small"
                            style={{ marginLeft: '30px' }}
                            onClick={() => {
                                handleDelete(params.row.id);
                            }}
                            startIcon={<DeleteIcon />}
                        >
                            Delete
                        </Button>
                    </div>
                )
            }
        }
    ];

    if (loading) {
        return <>
            <div className="eventsContainer space-y-3">
                <Skeleton className="h-[50px] w-[100px]" />
                <Skeleton className="h-[500px] w-full rounded-xl" />
            </div>
        </>
    }

    return (
        <div className="eventsContainer">

            {error ? <>Error while fetching</> :
                <div>
                    <div className="eventCreateBtnContainer">
                        <Link className="link" to="/createEvent">
                            <Button className="createEventBtn" variant="outlined" color="secondary" >Create</Button>
                        </Link>
                    </div>
                    <DataGrid
                        rows={events}
                        columns={columns}
                        initialState={{
                            pagination: {
                                paginationModel: { page: 0, pageSize: 10 },
                            },
                            sorting: {
                                sortModel: [{ field: 'createdAt', sort: 'desc' }], // Default sorting
                            },
                        }}
                        pageSizeOptions={[5, 10]}
                    />
                </div>
            }
        </div>
    )
}

export default Events