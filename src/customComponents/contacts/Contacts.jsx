import {useEffect, useState} from 'react';
import './contacts.css';
import {DataGrid} from '@mui/x-data-grid';
import Button from '@mui/material/Button';
import {Link} from 'react-router-dom';
// import DeleteIcon from '@mui/icons-material/Delete';
import {axiosToken} from '@/lib/utils';
import {Skeleton} from '@/components/ui/skeleton';

const Posts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [errorData, setErrorData] = useState(
    'Something went wrong please try again later!'
  );
  const [resolveLaoder, setResolveLoader] = useState(false);
  const fetchPosts = async () => {
    setError(false);
    try {
      const user = JSON.parse(localStorage.getItem('userInfo'));
      setError(false);
      setLoading(true);
      const res = await axiosToken.get('/contacts', {
        headers: {authorization: 'Bearer ' + user.accessToken},
      });
      console.log(res);
      setPosts(res.data);
      setLoading(false);
    } catch (err) {
      console.log(err);
      err.response && console.log("error data resomase", err.response.data);
      setError(true);
      setErrorData(err.response.data);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const resolveContact = async (id) => {
    setError(false);
    const user = JSON.parse(localStorage.getItem('userInfo'));
    try {
      const res = await axiosToken.put(
        `/contacts/update-contact/${id}`,
        {isResolved: true},
        {
          headers: {authorization: 'Bearer ' + user.accessToken},
        }
      );
      return res;
    } catch (err) {
      console.log(err);
      err.response && console.log(err.response.data);
      setError(true);
      throw err;
    }
  };

  const handleResolve = async (id) => {
    try {
      setResolveLoader(true);
      const res = await resolveContact(id);
      if (res.status === 200) {
        // Refetch the posts after successful deletion
        fetchPosts();
      }
      setResolveLoader(false);
    } catch (err) {
      console.log(err);
      setResolveLoader(false);
    }
  };

  const columns = [
    {
      field: 'createdAt',
      headerName: 'Created On',
      width: 120,
      valueGetter: (value) => `${value.split('T')[0]}`,
    },
    {field: 'name', headerName: 'Name', width: 150},
    {field: 'email', headerName: 'Email', width: 200},
    {
      field: 'query',
      headerName: 'Message',
      width: 150,
    },
    {field: 'phone', headerName: 'phone', width: 120},
    {field: 'country', headerName: 'Country', width: 100},
    {field: 'regionName', headerName: 'Region', width: 100},
    {field: 'city', headerName: 'City', width: 80},
    {field: 'resolvedBy', headerName: 'Resolved By', width: 100},
    {
      field: 'action',
      headerName: 'Action',
      width: 200,
      renderCell: (params) => {
        return (
          <div className="userListBtn">
            <Link
              style={{textDecoration: 'none'}}
              to={'/messages/' + params.row.id}
            >
              <Button
                className="btnuserListEdit"
                variant="outlined"
                color="primary"
                size="small"
              >
                View
              </Button>
            </Link>
            <Button
              variant="contained"
              color="primary"
              className=""
              size="small"
              style={{marginLeft: '30px'}}
              disabled={resolveLaoder}
              onClick={() => {
                handleResolve(params.row.id);
              }}
            >
              Resolve
            </Button>
          </div>
        );
      },
    },
  ];

  if (loading) {
    return (
      <>
        <div className="postsContainer space-y-3">
          <Skeleton className="h-[50px] w-[100px]" />
          <Skeleton className="h-[500px] w-full rounded-xl" />
        </div>
      </>
    );
  }

  return (
    <div className="postsContainer">
      {error ? (
        <div>{errorData.error}</div>
      ) : (
        <div>
          <DataGrid
            rows={posts}
            columns={columns}
            initialState={{
              pagination: {
                paginationModel: {page: 0, pageSize: 10},
              },
              sorting: {
                sortModel: [{field: 'createdAt', sort: 'desc'}], // Default sorting
              },
            }}
            sortingOrder={['asc', 'desc']}
            pageSizeOptions={[5, 10]}
          />
        </div>
      )}
    </div>
  );
};

export default Posts;
