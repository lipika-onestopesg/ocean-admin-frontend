/* eslint-disable react/prop-types */
// components/AnalyticsDashboard.jsx
import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  CircularProgress,
  Alert,
  Button,
  Tooltip,
  Divider
} from '@mui/material';
import {
  People as PeopleIcon,
  Visibility as VisibilityIcon,
  SmartToy as BotIcon,
  Psychology as AiIcon,
  ArrowBack as BackIcon,
  Laptop as LaptopIcon,
  Public as CountryIcon,
  Email as EmailIcon,
  Person as PersonIcon
} from '@mui/icons-material';
import { axiosToken } from "@/lib/utils";

const AnalyticsDashboard = () => {
  const { entityId, entityType } = useParams();
  const [analyticsData, setAnalyticsData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAnalyticsData();
  }, [entityId, entityType]);

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true);
      const response = await axiosToken.get(`/entityAnalytics/${entityType}/${entityId}`);
      setAnalyticsData(response.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    window.history.back();
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        Error loading analytics: {error}
      </Alert>
    );
  }

  if (!analyticsData) {
    return (
      <Alert severity="info">
        No analytics data found for this {entityType}.
      </Alert>
    );
  }

  const { summary, contentViews, pageViews, recentActivity, usersWithEmails } = analyticsData;

  const StatCard = ({ icon, title, value, description, color = 'primary' }) => (
    <Card sx={{ height: '100%', border: 1, borderColor: 'divider' }}>
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" alignItems="center" mb={2}>
          <Box sx={{ color: `${color}.main`, mr: 2 }}>
            {icon}
          </Box>
          <Typography variant="h6" fontWeight="600">
            {title}
          </Typography>
        </Box>
        <Typography variant="h3" fontWeight="700" color={`${color}.main`} gutterBottom>
          {value.toLocaleString()}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      </CardContent>
    </Card>
  );

  const BreakdownCard = ({ title, data, description }) => (
    <Card variant="outlined" sx={{ mb: 2 }}>
      <CardContent>
        <Typography variant="subtitle1" fontWeight="600" gutterBottom>
          {title}
        </Typography>
        {description && (
          <Typography variant="body2" color="text.secondary" mb={2}>
            {description}
          </Typography>
        )}
        <Table size="small">
          <TableBody>
            {data.map((item) => (
              <TableRow key={item.name}>
                <TableCell sx={{ border: 'none', py: 1 }}>
                  {item.name}
                </TableCell>
                <TableCell align="right" sx={{ border: 'none', py: 1 }}>
                  {item.count}
                </TableCell>
                <TableCell align="right" sx={{ border: 'none', py: 1, color: 'primary.main', fontWeight: '600' }}>
                  {item.percentage}%
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ p: 3, maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <Box display="flex" alignItems="center" mb={4}>
        <Button
          startIcon={<BackIcon />}
          onClick={handleBack}
          sx={{ mr: 3 }}
          variant="outlined"
        >
          Back
        </Button>
        <Box>
          <Typography variant="h4" fontWeight="700" gutterBottom>
            Analytics Dashboard
          </Typography>
          <Typography variant="h6" color="text.secondary">
            {entityType.charAt(0).toUpperCase() + entityType.slice(1)} • Performance Overview
          </Typography>
        </Box>
      </Box>

      {/* Key Performance Indicators */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={<VisibilityIcon fontSize="large" />}
            title="Total Views"
            value={summary.totalViews}
            description="All visits to your content"
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={<PeopleIcon fontSize="large" />}
            title="Real Visitors"
            value={summary.humanViews}
            description="Genuine human interactions"
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={<PersonIcon fontSize="large" />}
            title="Unique Visitors"
            value={summary.uniqueVisitors}
            description="Different people who visited"
            color="info"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            icon={<EmailIcon fontSize="large" />}
            title="Leads Captured"
            value={summary.usersWithEmails}
            description="Visitors who provided emails"
            color="secondary"
          />
        </Grid>
      </Grid>

      {/* Engagement Overview */}
      <Card sx={{ mb: 4, border: 1, borderColor: 'divider' }}>
        <CardContent>
          <Typography variant="h6" fontWeight="600" gutterBottom>
            Engagement Overview
          </Typography>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <Box textAlign="center" p={2}>
                <Typography variant="h4" color="info.main" fontWeight="700">
                  {contentViews.total}
                </Typography>
                <Typography variant="h6" gutterBottom>Content Views</Typography>
                <Typography variant="body2" color="text.secondary">
                  Detailed views of your content
                </Typography>
                <Box mt={1}>
                  <Chip 
                    label={`${contentViews.human} human`} 
                    size="small" 
                    color="success" 
                    variant="outlined"
                  />
                </Box>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box textAlign="center" p={2}>
                <Typography variant="h4" color="primary.main" fontWeight="700">
                  {pageViews.total}
                </Typography>
                <Typography variant="h6" gutterBottom>Page Views</Typography>
                <Typography variant="body2" color="text.secondary">
                  General page visits
                </Typography>
                <Box mt={1}>
                  <Chip 
                    label={`${pageViews.uniqueVisitors} unique`} 
                    size="small" 
                    color="info" 
                    variant="outlined"
                  />
                </Box>
              </Box>
            </Grid>
            <Grid item xs={12} md={4}>
              <Box textAlign="center" p={2}>
                <Typography variant="h4" color="success.main" fontWeight="700">
                  {summary.engagementRate}%
                </Typography>
                <Typography variant="h6" gutterBottom>Engagement Rate</Typography>
                <Typography variant="body2" color="text.secondary">
                  Percentage of visitors who viewed detailed content
                </Typography>
                <Tooltip title="Shows how engaging your content is to visitors">
                  <Chip 
                    label="What's this?" 
                    size="small" 
                    variant="outlined"
                  />
                </Tooltip>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Grid container spacing={3}>
        {/* Content Views Analysis */}
        <Grid item xs={12} md={6}>
          <Card sx={{ border: 1, borderColor: 'divider' }}>
            <CardContent>
              <Typography variant="h6" fontWeight="600" gutterBottom color="info.main">
                Content Views Analysis
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                When visitors specifically engage with your content details
              </Typography>
              
              <Box mb={2}>
                <Typography variant="body1" fontWeight="600">
                  Visitor Types:
                </Typography>
                <Box display="flex" gap={1} mt={1}>
                  <Chip label={`${contentViews.human} Human`} color="success" size="small" />
                  <Chip label={`${contentViews.bot} Bots`} color="warning" size="small" />
                  <Chip label={`${contentViews.ai} AI`} color="secondary" size="small" />
                </Box>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <BreakdownCard
                    title="📍 Devices"
                    data={contentViews.devices}
                    description="What devices visitors use"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <BreakdownCard
                    title="🌍 Countries"
                    data={contentViews.countries}
                    description="Where visitors are from"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <BreakdownCard
                    title="🚀 Traffic Sources"
                    data={contentViews.sources}
                    description="How visitors found you"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <BreakdownCard
                    title="🌐 Browsers"
                    data={contentViews.browsers}
                    description="What browsers they use"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Page Views Analysis */}
        <Grid item xs={12} md={6}>
          <Card sx={{ border: 1, borderColor: 'divider' }}>
            <CardContent>
              <Typography variant="h6" fontWeight="600" gutterBottom color="primary.main">
                Page Views Analysis
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                General visits to pages containing your content
              </Typography>

              <Box mb={2}>
                <Typography variant="body1" fontWeight="600">
                  Audience Insights:
                </Typography>
                <Box display="flex" gap={1} mt={1} flexWrap="wrap">
                  <Chip label={`${pageViews.uniqueVisitors} Unique visitors`} color="info" size="small" />
                  <Chip label={`${summary.loggedInUsers} Logged-in users`} color="success" size="small" />
                  <Chip label={`${summary.usersWithEmails} Email leads`} color="secondary" size="small" />
                </Box>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <BreakdownCard
                    title="📍 Devices"
                    data={pageViews.devices}
                    description="What devices visitors use"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <BreakdownCard
                    title="🌍 Countries"
                    data={pageViews.countries}
                    description="Where visitors are from"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <BreakdownCard
                    title="🚀 Traffic Sources"
                    data={pageViews.sources}
                    description="How visitors found you"
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <BreakdownCard
                    title="🌐 Browsers"
                    data={pageViews.browsers}
                    description="What browsers they use"
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Activity & Leads */}
        <Grid item xs={12} lg={8}>
          <Card sx={{ border: 1, borderColor: 'divider' }}>
            <CardContent>
              <Typography variant="h6" fontWeight="600" gutterBottom>
                Recent Activity
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Latest interactions with your content
              </Typography>
              
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell><strong>Time</strong></TableCell>
                      <TableCell><strong>Type</strong></TableCell>
                      <TableCell><strong>Location</strong></TableCell>
                      <TableCell><strong>Device</strong></TableCell>
                      <TableCell><strong>Source</strong></TableCell>
                      <TableCell><strong>Contact</strong></TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {recentActivity.map((activity) => (
                      <TableRow key={activity.id} hover>
                        <TableCell>
                          <Typography variant="body2">
                            {new Date(activity.createdAt).toLocaleDateString()}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {new Date(activity.createdAt).toLocaleTimeString()}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={activity.type} 
                            size="small"
                            color={activity.type === 'Content View' ? 'info' : 'primary'}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          {activity.country !== 'Unknown' ? activity.country : 'Unknown'}
                        </TableCell>
                        <TableCell>
                          {activity.deviceType || 'Desktop'}
                        </TableCell>
                        <TableCell>
                          <Chip 
                            label={activity.trafficSource || 'Direct'} 
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          {activity.email ? (
                            <Tooltip title="This visitor provided their email">
                              <Chip 
                                label={activity.email} 
                                size="small" 
                                color="success"
                                icon={<EmailIcon />}
                              />
                            </Tooltip>
                          ) : activity.isAI ? (
                            <Chip label="AI Agent" size="small" color="secondary" />
                          ) : activity.isBot ? (
                            <Chip label="Bot" size="small" color="warning" />
                          ) : (
                            <Chip label="Anonymous" size="small" variant="outlined" />
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>

        {/* Leads Captured */}
        <Grid item xs={12} lg={4}>
          <Card sx={{ border: 1, borderColor: 'divider' }}>
            <CardContent>
              <Typography variant="h6" fontWeight="600" gutterBottom>
                Leads Captured
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Visitors who provided email addresses
              </Typography>
              
              {usersWithEmails.length > 0 ? (
                <Box>
                  {usersWithEmails.map((user, index) => (
                    <Box key={index} sx={{ py: 1, borderBottom: index < usersWithEmails.length - 1 ? 1 : 0, borderColor: 'divider' }}>
                      <Typography variant="body2" fontWeight="600">
                        {user.email}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Visited on {new Date(user.lastSeen).toLocaleDateString()}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Typography variant="body2" color="text.secondary" textAlign="center" py={3}>
                  No email leads captured yet
                </Typography>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default AnalyticsDashboard;