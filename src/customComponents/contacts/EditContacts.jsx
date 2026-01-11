import {useEffect, useState} from 'react';
import {useParams} from 'react-router-dom'; // Adjust based on routing
import {
  Card,
  CardContent,
  Typography,
  Grid,
  CircularProgress,
  Button,
} from '@mui/material';
import {axiosToken} from '@/lib/utils';

const EditContacts = () => {
  const {id} = useParams(); // Retrieve the contact ID from the URL
  const [contact, setContact] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchContactDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const user = JSON.parse(localStorage.getItem('userInfo'));
      const res = await axiosToken.get(`/contacts/${id}`, {
        headers: {authorization: 'Bearer ' + user.accessToken},
      });
      setContact(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch contact details. Please try again later.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContactDetails();
  }, [id]);

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '100vh',
        }}
      >
        <CircularProgress />
      </div>
    );
  }

  if (error) {
    return (
      <Typography color="error" align="center">
        {error}
      </Typography>
    );
  }

  return (
    <div style={{padding: '20px'}}>
      <Card variant="outlined" style={{maxWidth: '800px', margin: '0 auto'}}>
        <CardContent>
          <Typography variant="h5" component="div" gutterBottom>
            Contact Submission Details
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle1" sx={{fontWeight: '600'}}>
                Name
              </Typography>
              <Typography variant="body1">{contact.name || 'N/A'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                Email
              </Typography>
              <Typography variant="body1">{contact.email || 'N/A'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                Phone
              </Typography>
              <Typography variant="body1">{contact.phone || 'N/A'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                Query
              </Typography>
              <Typography variant="body1">{contact.query || 'N/A'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                IP Address
              </Typography>
              <Typography variant="body1">{contact.ip || 'N/A'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                Resolved
              </Typography>
              <Typography variant="body1">
                {contact.isResolved ? 'Yes' : 'No'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                Country
              </Typography>
              <Typography variant="body1">
                {contact.country || 'N/A'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                Region
              </Typography>
              <Typography variant="body1">
                {contact.regionName || 'N/A'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                City
              </Typography>
              <Typography variant="body1">{contact.city || 'N/A'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                Latitude
              </Typography>
              <Typography variant="body1">{contact.lat || 'N/A'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                Longitude
              </Typography>
              <Typography variant="body1">{contact.lon || 'N/A'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                Created At
              </Typography>
              <Typography variant="body1">
                {new Date(contact.createdAt).toLocaleString() || 'N/A'}
              </Typography>
            </Grid>
          </Grid>
          <div style={{marginTop: '20px', textAlign: 'center'}}>
            <Button
              variant="contained"
              color="primary"
              onClick={() => window.history.back()}
            >
              Back to List
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EditContacts;
