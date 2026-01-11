import { useEffect, useState } from 'react';
import './newsletterSignups.css';
import { DataGrid } from '@mui/x-data-grid';
import { axiosToken } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@mui/material';

const NewsLetterSignups = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [errorData, setErrorData] = useState('Something went wrong please try again later!');
  const [selectedRows, setSelectedRows] = useState([]);

  const fetchPosts = async () => {
    setError(false);
    try {
      const user = JSON.parse(localStorage.getItem('userInfo'));
      setLoading(true);
      const res = await axiosToken.get('/contacts/get-newsletters-signups', {
        headers: { authorization: 'Bearer ' + user.accessToken },
      });
      setPosts(res.data);
      setLoading(false);
    } catch (err) {
      console.log(err);
      setError(true);
      setErrorData(err.response?.data || 'An error occurred');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const columns = [
    { field: 'id', headerName: 'ID', width: 80 },
    { field: 'createdAt', headerName: 'Created On', width: 120, valueGetter: (value) => `${value.split('T')[0]}`},
    { field: 'email', headerName: 'Email', width: 250 },
    { field: 'country', headerName: 'Country', width: 180 },
    { field: 'regionName', headerName: 'Region', width: 200 },
    { field: 'city', headerName: 'City', width: 200 },
    { field: 'timezone', headerName: 'Time-zone', width: 200 },
  ];

  const exportToCSV = () => {
    const emails = selectedRows.length > 0 
      ? posts.filter(post => selectedRows.includes(post.id)).map(post => post.email) 
      : posts.map(post => post.email);
    
    if (emails.length === 0) return;
    
    const csvContent = 'data:text/csv;charset=utf-8,' + ['Email', ...emails].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.href = encodedUri;
    link.download = 'newsletter_emails.csv';
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="postsContainer space-y-3">
        <Skeleton className="h-[50px] w-[100px]" />
        <Skeleton className="h-[500px] w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="postsContainer">
      {error ? (
        <>{errorData.error}</>
      ) : (
        <div>
          <Button variant="contained" color="primary" onClick={exportToCSV} style={{ marginBottom: '10px' }}>
            Export Emails to CSV
          </Button>
          <DataGrid
            rows={posts}
            columns={columns}
            checkboxSelection
            onRowSelectionModelChange={(newSelection) => setSelectedRows(newSelection)}
            initialState={{
              pagination: {
                paginationModel: { page: 0, pageSize: 10 },
              },
              sorting: {
                sortModel: [{ field: 'createdAt', sort: 'desc' }],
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

export default NewsLetterSignups;