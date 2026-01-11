import { useEffect, useState } from "react";
import "./users.css";
import { DataGrid } from "@mui/x-data-grid";
import Button from "@mui/material/Button";
import { Link } from "react-router-dom";
import DeleteIcon from "@mui/icons-material/Delete";
import { axiosToken } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const username = JSON.parse(localStorage.getItem("userInfo")).username;
  const [errorText, setErrorText] = useState("Error while fetching...");
  const fetchUsers = async () => {
    try {
      const user = JSON.parse(localStorage.getItem("userInfo"));
      setError(false);
      setErrorText("Error while fetching...");
      setLoading(true);
      const res = await axiosToken.get("/users", {
        headers: { authorization: "Bearer " + user.accessToken },
      });
      console.log(res);
      setUsers(res.data);
      setLoading(false);
    } catch (err) {
      console.log(err);
      err.response && console.log(err.response.data);
      if (err.response.status >= 400 && err.response.status < 500) {
        setErrorText(err.response.data.error);
      }
      setError(true);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const deleteUser = async (id) => {
    const user = JSON.parse(localStorage.getItem("userInfo"));
    try {
      const res = await axiosToken.delete(`/users/delete-user/${id}`, {
        headers: { authorization: "Bearer " + user.accessToken },
      });
      return res;
    } catch (err) {
      console.log(err);
      err.response && console.log(err.response.data);
      throw err;
    }
  };

  const handleDelete = async (id) => {
    console.log(id);
    try {
      const res = await deleteUser(id);
      if (res.status === 204) {
        // Refetch the users after successful deletion
        fetchUsers();
      }
    } catch (err) {
      console.log(err);
    }
  };

  const columns = [
    {
      field: "createdAt",
      headerName: "Created On",
      width: 100,
      valueGetter: (value) => `${value.split("T")[0]}`,
    },
    { field: "email", headerName: "User Email", width: 250 },
    { field: "name", headerName: "Name", width: 150 },
    {
      field: "username",
      headerName: "Username",
      width: 200,
    },
    { field: "isAdmin", headerName: "Admin", width: 80 },
    { field: "isSuperAdmin", headerName: "Super Admin", width: 110 },
    {
      field: "isDeleted",
      headerName: "Status",
      width: 150,
      renderCell: (params) => (
        <span style={{ color: params.value ? 'red' : 'green', fontWeight: 'bold' }}>
          {params.value ? 'DISCONNECTED' : 'ACTIVE'}
        </span>
      ),
    },
    {
      field: "action",
      headerName: "Action",
      width: 200,
      renderCell: (params) => {
        // if (
        //   username === params.row.username ||
        //   params.row.username === "admin" ||
        //   params.row.isDeleted === true
        // ) {
        //   return <div></div>;
        // }
        return (
          <div className="userListBtn">
            {(
          username === params.row.username 
        ) && <Link
              style={{ textDecoration: 'none' }}
              to={"/users/" + params.row.id}
            >
              <Button
                className="btnuserListEdit"
                variant="outlined"
                color="primary"
                size="small"
              >
                Edit
              </Button>
            </Link>}

            {(
          
          params.row.username !== "admin" &&
          params.row.isDeleted !== true
        ) && <Button
              variant="contained"
              color="secondary"
              className=""
              size="small"
              style={{ marginLeft: "30px" }}
              onClick={() => {
                handleDelete(params.row.id);
              }}
              startIcon={<DeleteIcon />}
            >
              Delete
            </Button>}
          </div>
        );
      },
    },
  ];

  if (loading) {
    return (
      <div className="usersContainer">
        {Array.from({ length: 5 }).map((_, index) => (
          <div className="space-y-4" key={index}>
            <Skeleton className="h-[20px] w-full" />
            <Skeleton className="h-[50px] w-full" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="usersContainer">
      {error ? (
        <>
          <div className="flex align-center justify-center error">
            {errorText}
          </div>
        </>
      ) : (
        <div>
          <div className="userCreateBtnContainer">
            <Link className="link" to="/createuser">
              <Button
                className="createUserBtn"
                variant="outlined"
                color="secondary"
              >
                Create
              </Button>
            </Link>
          </div>
          <DataGrid
            rows={users}
            columns={columns}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 10 },
              },
            }}
            pageSizeOptions={[5, 10]}
          />
        </div>
      )}
    </div>
  );
};

export default Users;
