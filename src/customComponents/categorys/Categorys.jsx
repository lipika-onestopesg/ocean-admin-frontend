import { useEffect, useState } from "react";
import "./categorys.css";
import { DataGrid } from '@mui/x-data-grid';
import Button from '@mui/material/Button';
import { Link } from "react-router-dom";
import DeleteIcon from '@mui/icons-material/Delete';
import { axiosToken } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

const Categorys = () => {

    const [categorys, setCategorys] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchCategorys = async () => {
        try {
            setError(false);
            setLoading(true);
            const res = await axiosToken.get("/categorys");
            console.log(res)
            setCategorys(res.data);
            setLoading(false);
        } catch (err) {
            console.log(err)
            err.response && console.log(err.response.data);
            setError(true);
            setLoading(false)
        }
    }

    useEffect(() => {

        fetchCategorys();
    }, []);

    const deleteCategory = async (id) => {
        const user = JSON.parse(localStorage.getItem("userInfo"));
        try {
            const res = await axiosToken.delete(`/categorys/delete-category/${id}`, {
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
            const res = await deleteCategory(id);
            if (res.status === 204) {
                // Refetch the categorys after successful deletion
                fetchCategorys();
            }
        } catch (err) {
            console.log(err);

        }

    }

    const columns = [
        { field: 'createdAt', headerName: 'Created On', width: 200, valueGetter: (value) => `${value.split("T")[0]}` },
        { field: 'slug', headerName: 'unique slug', width: 250 },
        { field: 'title', headerName: 'title', width: 200 },
        { field: 'username', headerName: 'Created By', width: 150 },
        {
            field: 'action',
            headerName: 'Action',
            width: 200,
            renderCell: (params) => {
                return (
                    <div className="userListBtn">
                        <Link
                            style={{ textDecoration: 'none' }}
                            to={"/categorys/" + params.row.id}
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
            <div className="postsContainer space-y-3">
                <Skeleton className="h-[50px] w-[100px]" />
                <Skeleton className="h-[500px] w-full rounded-xl" />
            </div>
        </>
    }

    return (
        <div className="categorysContainer">

            {error ? <>Error while fetching....</> :
                <div>
                    <div className="categoryCreateBtnContainer">
                        <Link className="link" to="/createCategory">
                            <Button className="createCategoryBtn" variant="outlined" color="secondary" >Create</Button>
                        </Link>
                    </div>
                    <DataGrid
                        rows={categorys}
                        columns={columns}
                        initialState={{
                            pagination: {
                                paginationModel: { page: 0, pageSize: 10 },
                            },
                        }}
                        pageSizeOptions={[5, 10]}
                    />
                </div>
            }
        </div>
    )
}

export default Categorys