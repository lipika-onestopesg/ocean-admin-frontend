import React, {useEffect, useState} from 'react';

import './posts.css';
import {DataGrid} from '@mui/x-data-grid';
import Button from '@mui/material/Button';
import {Link} from 'react-router-dom';
import DeleteIcon from '@mui/icons-material/Delete';
import {axiosToken} from '@/lib/utils';
import {Skeleton} from '@/components/ui/skeleton';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
// import DialogContent from '@mui/material/DialogContent';
// import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Slide from '@mui/material/Slide';
import { LinearProgress } from '@mui/material';
import RestoreFromTrashIcon from '@mui/icons-material/RestoreFromTrash';
import AnalyticsButton from "./AnalyticsButton"

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const Posts = () => {
  const [open, setOpen] = useState(false);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [idToDelete, setIdToDelete] = useState('');
  const handleClickOpen = (id) => {
    setIdToDelete(id);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const fetchPosts = async () => {
    try {
      setError(false);
      setLoading(true);
      const res = await axiosToken.get('/posts');
      console.log(res);
      setPosts(res.data);
      setLoading(false);
    } catch (err) {
      console.log(err);
      err.response && console.log(err.response.data);
      setError(true);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const deletePost = async (id) => {
    const user = JSON.parse(localStorage.getItem('userInfo'));
    try {
      const res = await axiosToken.delete(`/posts/delete-post/${id}`, {
        headers: {authorization: 'Bearer ' + user.accessToken},
      });
      return res;
    } catch (err) {
      console.log(err);
      err.response && console.log(err.response.data);
      throw err;
    }
  };

  const handleRecovery = async (id) =>{
    const user = JSON.parse(localStorage.getItem('userInfo'));
    try {
      const res = await axiosToken.put(`/posts/recover-post/${id}`, {}, {
        headers: {authorization: 'Bearer ' + user.accessToken},
      });
      fetchPosts();
      return res;
    } catch (err) {
      console.log(err);
      err.response && console.log(err.response.data);
      throw err;
    }
  };
  

  const handleDelete = async () => {
    try {
      setLoading(true);
      const res = await deletePost(idToDelete);
      if (res.status === 204) {
        setIdToDelete('');
        setOpen(false);
        // Refetch the posts after successful deletion
        fetchPosts();
      }
      setLoading(false);
    } catch (err) {
      setIdToDelete('');
      setOpen(false);
      setLoading(false);
      console.log(err);
    }
  };

  const columns = [
    {
      field: 'createdAt',
      headerName: 'Created On',
      width: 200,
      valueGetter: (value) => `${value.split('T')[0]}`,
    },
    {field: 'slug', headerName: 'unique slug', width: 250},
    {field: 'title', headerName: 'title', width: 200},
    {
      field: 'views',
      headerName: 'views',
      width: 60,
    },
    {field: 'isDeleted', headerName: 'isDeleted', width: 100,
    renderCell: (params) => (
        <span style={{ color: params.value === true  ? 'red' : 'black', fontWeight: 'bold' }}>
          {params.value === true ? 'Post Deleted' : '-'}
        </span>
      ),
    },
    {field: 'username', headerName: 'Created by', width: 100},
    {field: 'lastUpdatedBy', headerName: 'Last UpdatedBy', width: 100},
    {field: 'postedBy', headerName: 'Posted by', width: 150},
    {
      field: 'action',
      headerName: 'Action',
      width: 300,
      renderCell: (params) => {
        return (
          <div className="userListBtn">
            <Link
              style={{textDecoration: 'none'}}
              to={'/posts/' + params.row.id}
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
           
            <AnalyticsButton entityId={params.row.id} entityType={"post"} createdOn={params.row.createdAt}/>
            
            { params.row.isDeleted !== true && <Button
              variant="contained"
              color="secondary"
              className=""
              size="small"
              style={{marginLeft: '30px'}}
              onClick={() => {
                handleClickOpen(params.row.id);
              }}
              startIcon={<DeleteIcon />}
            >
              Delete
            </Button>}
            { params.row.isDeleted === true && <Button
              variant="contained"
              color="primary"
              className=""
              size="small"
              style={{marginLeft: '30px'}}
              onClick={() => {
                handleRecovery(params.row.id);
              }}
              startIcon={<RestoreFromTrashIcon />}
            >
              Recover
            </Button>}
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
    <>
      <div className="postsContainer">
        {error ? (
          <>Error while fetching</>
        ) : (
          <div>
            <div className="postCreateBtnContainer">
              <Link className="link" to="/createPost">
                <Button
                  className="createPostBtn"
                  variant="outlined"
                  color="secondary"
                >
                  Create
                </Button>
              </Link>
            </div>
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
      <Dialog
        open={open}
        slots={{
          transition: Transition,
        }}
        keepMounted
        onClose={handleClose}
        aria-describedby="alert-dialog-slide-description"
      >
        <DialogTitle>
          {' Are you sure you want to delete this post ?'}
        </DialogTitle>
        {/* <DialogContent>
          <DialogContentText id="alert-dialog-slide-description">
            Are you sure you want to delete this post ?
          </DialogContentText>
        </DialogContent> */}
       { loading ?  <LinearProgress /> :<DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleDelete}>Agree</Button>
        </DialogActions>}
      </Dialog>
    </>
  );
};

export default Posts;
