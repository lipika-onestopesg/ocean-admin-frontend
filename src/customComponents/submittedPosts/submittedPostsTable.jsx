import { useEffect, useState } from 'react';
import './submitedPostTable.css';
import { DataGrid } from '@mui/x-data-grid';
import Button from '@mui/material/Button';
import { Link } from 'react-router-dom';
import { axiosToken } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

const SubmittedPostsTable = () => {
  const [submittedPosts, setSubmittedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSubmittedPosts = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('userInfo'));
      setError(false);
      setLoading(true);
      const res = await axiosToken.get('/submittedPosts', {
        headers: { authorization: 'Bearer ' + user.accessToken },
      });
      setSubmittedPosts(res.data);
      setLoading(false);
    } catch (err) {
      console.log(err);
      setError(true);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmittedPosts();
  }, []);

  const columns = [
    {
      field: 'createdAt',
      headerName: 'Created On',
      width: 120,
      valueGetter: (value) => `${value.split('T')[0]}`,
    },
    { field: 'title', headerName: 'Title', width: 200 },
    {
  field: 'desc',
  headerName: 'Description',
  width: 250,
  renderCell: (params) => (
    params.row.desc ? (
      <div 
        dangerouslySetInnerHTML={{ __html: params.row.desc }}
        style={{
          maxHeight: '100px',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical'
        }}
      />
    ) : 'No description'
  ),
},
    {
      field: 'img',
      headerName: 'Image',
      width: 100,
      renderCell: (params) => (
        params.row?.img ? (
          <div className="companyImageLogo">
            <img src={params?.row?.img} alt="" style={{ width: '50px', height: '50px', objectFit: 'cover' }} />
          </div>
        ) : 'No image'
      ),
    },
    {
      field: 'userCountry',
      headerName: 'Country',
      width: 120,
      
    },
    {
      field: 'region',
      headerName: 'Region',
      width: 120,
    
    },
    {
      field: 'user',
      headerName: 'Submitted by',
      width: 180,
      renderCell: (params) => (
        <div>
          <span>{params.row.user?.name || 'Unknown'}</span>
          <br />
          <span style={{ fontSize: '0.8rem', color: '#666' }}>
            {params.row.user?.email}
          </span>
        </div>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => (
        <span style={{ 
          color: params.row.status === 'APPROVED' ? 'green' : 
                params.row.status === 'REJECTED' ? 'red' : 'orange',
          fontWeight: 'bold'
        }}>
          {params.row.status}
        </span>
      ),
    },
    {
      field: 'action',
      headerName: 'Action',
      width: 120,
      renderCell: (params) => (
        <Link to={`/submittedposts/${params.row.id}`} style={{ textDecoration: 'none' }}>
          <Button variant="contained" size="small" color="primary">
            View
          </Button>
        </Link>
      ),
    },
  ];

  if (loading) {
    return (
      <div className="companysContainer space-y-3">
        <Skeleton className="h-[50px] w-[100px]" />
        <Skeleton className="h-[100px] w-full rounded-xl" />
        <Skeleton className="h-[50px] w-full" />
        <Skeleton className="h-[200px] w-full rounded-xl" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="companysContainer">
        <div className="error-message">
          Error while fetching submitted posts
          <Button 
            variant="contained" 
            color="primary" 
            onClick={fetchSubmittedPosts}
            style={{ marginTop: '1rem' }}
          >
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="companysContainer">
      <div className="datagrid-container">
        <DataGrid
          rows={submittedPosts}
          columns={columns}
          initialState={{
            pagination: {
              paginationModel: { page: 0, pageSize: 10 },
            },
          }}
          pageSizeOptions={[5, 10, 25]}
          getRowId={(row) => row.id}
          autoHeight
        />
      </div>
    </div>
  );
};

export default SubmittedPostsTable;