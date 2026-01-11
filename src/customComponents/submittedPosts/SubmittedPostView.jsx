import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { axiosToken } from '@/lib/utils';
import { Button, CircularProgress, Chip, Box, Typography, Paper, Divider } from '@mui/material';
import dayjs from 'dayjs';
//import DOMPurify from 'dompurify';

const SubmittedPostView = () => {
  const { id } = useParams();
  console.log(id)
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchPost = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('userInfo'));
      setLoading(true);
      const res = await axiosToken.get(`/submittedPosts/${id}`, {
        headers: { authorization: 'Bearer ' + user.accessToken },
      });
      setPost(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError(err.message);
      setLoading(false);
    }
  };

  // Function to convert submitted post to regular post (will be implemented later)
  const handleConvertToPost = () => {
    console.log('Convert to post functionality will be implemented later');
    // TODO: Implement conversion logic
  };

  useEffect(() => {
    fetchPost();
  }, [id]);

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box p={3}>
        <Typography variant="h6" color="error" gutterBottom>
          Error loading post
        </Typography>
        <Typography paragraph>{error}</Typography>
        <Button variant="contained" onClick={fetchPost}>
          Retry
        </Button>
        <Button variant="outlined" onClick={() => window.history.back()} sx={{ ml: 2 }}>
          Go Back
        </Button>
      </Box>
    );
  }

  if (!post) {
    return (
      <Box p={3}>
        <Typography variant="h6" gutterBottom>
          Post not found
        </Typography>
        <Button variant="contained" onClick={() => window.history.back()}>
          Go Back
        </Button>
      </Box>
    );
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'APPROVED': return 'success';
      case 'REJECTED': return 'error';
      case 'PENDING': return 'warning';
      case 'FEEDBACK': return 'info';
      default: return 'default';
    }
  };

  return (
    <Box sx={{ p: 3, maxWidth: '1200px', margin: '0 auto' }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1">
          {post.title}
        </Typography>
        <Chip 
          label={post.status} 
          color={getStatusColor(post.status)} 
          sx={{ fontWeight: 'bold' }}
        />
      </Box>

      <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="subtitle1" color="text.secondary">
            Submitted by: {post.user?.name || 'Unknown'} ({post.user?.email})
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            {dayjs(post.createdAt).format('MMMM D, YYYY [at] h:mm A')}
          </Typography>
        </Box>

        {post.categories && post.categories.length > 0 && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="subtitle2" gutterBottom>
              Categories:
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {post.categories.map((category, index) => (
                <Chip key={index} label={category} variant="outlined" />
              ))}
            </Box>
          </Box>
        )}

        {post.img && (
          <Box sx={{ mb: 3 }}>
            <img 
              src={post.img} 
              alt="Post header" 
              style={{ 
                maxWidth: '100%', 
                maxHeight: '400px', 
                borderRadius: '8px',
                objectFit: 'contain'
              }} 
            />
          </Box>
        )}

        {post.desc && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Description
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <div 
              dangerouslySetInnerHTML={{ __html: post.desc }} 
              style={{ lineHeight: '1.6' }}
            />
          </Box>
        )}

        {/* {post.overview && (
          <Box sx={{ mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Overview
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <div 
              dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(post.overview) }} 
              style={{ lineHeight: '1.6' }}
            />
          </Box>
        )} */}

        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" gutterBottom>
            Submission Details
          </Typography>
          <Divider sx={{ mb: 2 }} />
          <Typography variant="body2" paragraph>
            <strong>IP Address:</strong> {post.ip}
          </Typography>
          <Typography variant="body2" paragraph>
            <strong>Location:</strong> {post.userCity || 'Unknown'}, {post.regionName || post.region || 'Unknown'}, {post.userCountry || 'Unknown'}
          </Typography>
          <Typography variant="body2" paragraph>
            <strong>ISP:</strong> {post.isp || 'Unknown'}
          </Typography>
          {post.feedback && (
            <Box sx={{ mt: 2, p: 2, bgcolor: 'background.paper', borderRadius: 1 }}>
              <Typography variant="subtitle2" color="text.secondary">
                Admin Feedback:
              </Typography>
              <Typography>{post.feedback}</Typography>
            </Box>
          )}
        </Box>
      </Paper>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
        <Button 
          variant="contained" 
          color="primary"
          onClick={handleConvertToPost}
        >
          Convert to Post
        </Button>
        <Button 
          variant="outlined" 
          onClick={() => window.history.back()}
        >
          Back to List
        </Button>
      </Box>
    </Box>
  );
};

export default SubmittedPostView;