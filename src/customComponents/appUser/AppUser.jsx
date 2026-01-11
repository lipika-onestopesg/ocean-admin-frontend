import { useEffect, useState } from "react";
import UserUpdate from "./userUpdate/userUpdate";
import "./appUser.css";
import { DataGrid } from "@mui/x-data-grid";
import Button from "@mui/material/Button";
import { axiosToken } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

const AppUser = () => {
  const [appUsers, setAppUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
    const [selectedRows, setSelectedRows] = useState([]);

  const fetchAppUsers = async () => {
    try {
      setError(false);
      setLoading(true);
      const res = await axiosToken.get("/appUsers");
      console.log(res);
      setAppUsers(res.data);
      setLoading(false);
    } catch (err) {
      console.log(err);
      err.response && console.log(err.response.data);
      setError(true);
      setLoading(false);
    }
  };


  const exportToCSV = () => {
    const emails = selectedRows.length > 0 
      ? appUsers.filter(post => selectedRows.includes(post.id)).map(post => post.email) 
      : appUsers.map(post => post.email);
    
    if (emails.length === 0) return;
    
    const csvContent = 'data:text/csv;charset=utf-8,' + ['Email', ...emails].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.href = encodedUri;
    link.download = 'emails.csv';
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    fetchAppUsers();
  }, []);

  const columns = [
    {
      field: "createdAt",
      headerName: "Created On",
      width: 120,
      valueGetter: (value) => `${value.split("T")[0]}`,
    },
    {
      field: "image",
      headerName: "Image",
      width: 100,
      renderCell: (params) => {
        return (
          <div className="companyImageLogo">
            <img src={params.row.image} alt="img-person" />
          </div>
        );
      },
    },
    { field: "name", headerName: "name", width: 200 },
    { field: "email", headerName: "email", width: 200 },
    {
    field: "lastActiveAt",
    headerName: "Last Active",
    width: 220,
    renderCell: (params) => {
      if (!params.value) return "Not available";

      const date = new Date(params.value);

      const formatted = date.toLocaleString(undefined, {
        weekday: "short", 
        year: "numeric",
        month: "short", 
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      return (
        <span style={{ fontSize: "0.9rem", color: "#444" }}>
        {formatted}
        </span>
      );
    },
  },
  ];

  if (loading) {
    return (
      <>
        <div className="coursesContainer space-y-3">
          <Skeleton className="h-[50px] w-[100px]" />
          <Skeleton className="h-[500px] w-full rounded-xl" />
        </div>
      </>
    );
  }

  return (
    <div className="appUserContainer">
      <div className="coursesContainer">
        {error ? (
          <>Error while fetching</>
        ) : (
          <div>
            <Button variant="contained" color="primary" onClick={exportToCSV} style={{ marginBottom: '10px' }}>
            Export Emails to CSV
          </Button>
            <DataGrid
              rows={appUsers}
              columns={columns}
              onRowSelectionModelChange={(newSelection) => setSelectedRows(newSelection)}
              checkboxSelection
              initialState={{
                pagination: {
                  paginationModel: { page: 0, pageSize: 10 },
                },
                sorting: {
                  sortModel: [{ field: "createdAt", sort: "desc" }], // Default sorting
                },
              }}
              pageSizeOptions={[5, 10]}
            />
          </div>
        )}
      </div>
      <div>
        <UserUpdate />
      </div>
    </div>
  );
};

export default AppUser;