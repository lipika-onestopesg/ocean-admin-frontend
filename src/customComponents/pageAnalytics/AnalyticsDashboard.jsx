import { useState, useEffect } from 'react';
import {
   XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, 
} from 'recharts';
import {
  Card, CardContent, CardHeader, Grid, Typography, Box, TextField, MenuItem,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Chip, Tabs, Tab, Divider, IconButton, LinearProgress, Avatar, Breadcrumbs,
  Link, Select, FormControl, InputLabel, Pagination
} from '@mui/material';
import {
  Refresh, CalendarToday, Person, DesktopMac, Smartphone, Public,
  Email, TrendingUp, Visibility, Language, Devices, Home,
  Dashboard as DashboardIcon, List, BarChart as BarChartIcon
} from '@mui/icons-material';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import { axiosToken } from '@/lib/utils';

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D'];

const AnalyticsDashboard = () => {
  const [startDate, setStartDate] = useState(subDays(new Date(), 30));
  const [endDate, setEndDate] = useState(new Date());
  const [timeGrouping, setTimeGrouping] = useState('day');
  const [activeTab, setActiveTab] = useState(0);
  const [data, setData] = useState({
    timeSeries: [],
    pageTypes: [],
    trafficSources: [],
    geoDistribution: [],
    deviceBreakdown: [],
    emails: { emails: [], total: 0, page: 1, totalPages: 1 },
    userJourney: [],
    topPages: [],
    engagementMetrics: {}
  });
  const [loading, setLoading] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [emailPage, setEmailPage] = useState(1);

  useEffect(() => {
    fetchData();
  }, [startDate, endDate, timeGrouping, emailPage]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        startDate: startOfDay(startDate).toISOString(),
        endDate: endOfDay(endDate).toISOString(),
        groupBy: timeGrouping
      });

      const user = JSON.parse(localStorage.getItem('userInfo'));
     const [timeSeriesRes, pageTypesRes, trafficSourcesRes, geoDistributionRes, deviceBreakdownRes, emailsRes, topPagesRes, 
      // engagementMetricsRes,
       loyaltyRes] = await Promise.all([
  axiosToken.get(`/pageanalytics/page-views/time-series?${params}`, { headers: { authorization: 'Bearer ' + user.accessToken } }),
  axiosToken.get(`/pageanalytics/page-views/by-type?${params}`,     { headers: { authorization: 'Bearer ' + user.accessToken } }),
  axiosToken.get(`/pageanalytics/traffic-sources?${params}`,        { headers: { authorization: 'Bearer ' + user.accessToken } }),
  axiosToken.get(`/pageanalytics/geo-distribution?${params}`,       { headers: { authorization: 'Bearer ' + user.accessToken } }),
  axiosToken.get(`/pageanalytics/device-breakdown?${params}`,       { headers: { authorization: 'Bearer ' + user.accessToken } }),
  axiosToken.get(`/pageanalytics/captured-emails?${params}&page=${emailPage}&limit=20`, { headers: { authorization: 'Bearer ' + user.accessToken } }),
  axiosToken.get(`/pageanalytics/top-pages?${params}&limit=10`,     { headers: { authorization: 'Bearer ' + user.accessToken } }),
  // axiosToken.get(`/pageanalytics/engagement-metrics?${params}`,     { headers: { authorization: 'Bearer ' + user.accessToken } }),
  axiosToken.get(`/pageanalytics/visitors/loyalty?${params}`,       { headers: { authorization: 'Bearer ' + user.accessToken } }),
]);
      const loyalty = loyaltyRes.data;
      const timeSeries = timeSeriesRes.data;

      setData({
          timeSeries,
          pageTypes: pageTypesRes.data,                // [{name,value}]
          trafficSources: trafficSourcesRes.data,      // [{name,value}]
          geoDistribution: geoDistributionRes.data,    // [{name,value}]
          deviceBreakdown: deviceBreakdownRes.data,    // [{name,value}]
          emails: emailsRes.data,                      // {emails[], total, page, totalPages}
          topPages: topPagesRes.data,                  // [{name,value}]
          // engagementMetrics: engagementMetricsRes.data,
          loyalty: loyalty
        });
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUserJourney = async (email) => {
  try {
    const params = new URLSearchParams({
      startDate: startOfDay(startDate).toISOString(),
      endDate: endOfDay(endDate).toISOString()
    });
    const user = JSON.parse(localStorage.getItem('userInfo'));
    const res = await axiosToken.get(
      `/pageanalytics/user-journey/${encodeURIComponent(email)}?${params.toString()}`,
      { headers: { authorization: 'Bearer ' + user.accessToken } }
    );
    setData(prev => ({ ...prev, userJourney: res.data }));
    setSelectedEmail(email);
    setActiveTab(8); // ensure correct tab index
  } catch (e) {
    console.error('Error fetching user journey:', e);
  }
};

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const formatNumber = (num) => {
    return new Intl.NumberFormat().format(num);
  };

  const getEventTypeColor = (eventType) => {
    const eventColors = {
      'PAGE_VIEW': '#0088FE',
      'COMPANY_VIEW': '#00C49F',
      'POST_VIEW': '#FFBB28',
      'JOB_VIEW': '#FF8042',
      'COURSE_VIEW': '#8884D8',
      'EVENT_VIEW': '#82CA9D',
      'NEWS_PAGE_VIEW': '#FF6B6B',
      'JOBS_PAGE_VIEW': '#48DBFB',
      'MARKETPLACE_PAGE_VIEW': '#1DD1A1',
      'HOME_PAGE_VIEW': '#F368E0',
      'CONTACT_PAGE_VIEW': '#FF9F43',
      'COURSE_PAGE_VIEW': '#00D2D3',
      'EVENTS_PAGE_VIEW': '#54A0FF',
      'ABOUT_PAGE_VIEW': '#5F27CD'
    };
    
    return eventColors[eventType] || COLORS[Math.floor(Math.random() * COLORS.length)];
  };

  const getDeviceIcon = (deviceType) => {
    if (deviceType === 'DESKTOP') return <DesktopMac />;
    if (deviceType === 'MOBILE') return <Smartphone />;
    return <Devices />;
  };

  const getTotalViews = () => {
    return data.timeSeries.reduce((sum, item) => sum + item.count, 0);
  };

  const handleEmailPageChange = (event, value) => {
    setEmailPage(value);
  };

  return (
    <Box sx={{ p: 3, backgroundColor: '#f5f7fa', minHeight: '100vh' , flex: '1'}}>
      {/* Breadcrumbs */}
      <Breadcrumbs sx={{ mb: 2 }}>
        <Link color="inherit" href="/" sx={{ display: 'flex', alignItems: 'center' }}>
          <Home sx={{ mr: 0.5 }} fontSize="inherit" />
          Home
        </Link>
        <Typography color="text.primary" sx={{ display: 'flex', alignItems: 'center' }}>
          <DashboardIcon sx={{ mr: 0.5 }} fontSize="inherit" />
          Analytics Dashboard
        </Typography>
      </Breadcrumbs>

      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" component="h1" fontWeight="bold" color="primary">
          Analytics Dashboard
        </Typography>
        <IconButton onClick={fetchData} color="primary" sx={{ backgroundColor: 'white', boxShadow: 1 }}>
          <Refresh />
        </IconButton>
      </Box>

      {/* Summary Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(45deg, #2196F3 30%, #21CBF3 90%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Visibility sx={{ fontSize: 40, mr: 2 }} />
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    {formatNumber(getTotalViews())}
                  </Typography>
                  <Typography variant="body2">
                    Total Page Views
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(45deg, #66BB6A 30%, #81C784 90%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Email sx={{ fontSize: 40, mr: 2 }} />
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    {formatNumber(data.emails.total)}
                  </Typography>
                  <Typography variant="body2">
                    Emails Captured
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(45deg, #FFA726 30%, #FFB74D 90%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Language sx={{ fontSize: 40, mr: 2 }} />
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    {formatNumber(data.trafficSources.length)}
                  </Typography>
                  <Typography variant="body2">
                    Traffic Sources
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ background: 'linear-gradient(45deg, #AB47BC 30%, #BA68C8 90%)', color: 'white' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Public sx={{ fontSize: 40, mr: 2 }} />
                <Box>
                  <Typography variant="h4" fontWeight="bold">
                    {formatNumber(data.geoDistribution.length)}
                  </Typography>
                  <Typography variant="body2">
                    Countries
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Filters */}
      <Card sx={{ mb: 3, borderRadius: 2, boxShadow: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={3}>
              <TextField
                label="Start Date"
                type="date"
                value={format(startDate, 'yyyy-MM-dd')}
                onChange={(e) => setStartDate(new Date(e.target.value))}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <TextField
                label="End Date"
                type="date"
                value={format(endDate, 'yyyy-MM-dd')}
                onChange={(e) => setEndDate(new Date(e.target.value))}
                InputLabelProps={{ shrink: true }}
                fullWidth
              />
            </Grid>
            <Grid item xs={12} md={3}>
              <FormControl fullWidth>
                <InputLabel>Time Grouping</InputLabel>
                <Select
                  value={timeGrouping}
                  label="Time Grouping"
                  onChange={(e) => setTimeGrouping(e.target.value)}
                >
                  <MenuItem value="day">Day</MenuItem>
                  <MenuItem value="week">Week</MenuItem>
                  <MenuItem value="month">Month</MenuItem>
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} md={3}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CalendarToday sx={{ mr: 1, color: 'text.secondary' }} />
                <Typography variant="body2" color="text.secondary">
                  {formatNumber(getTotalViews())} total views
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {loading && <LinearProgress sx={{ mb: 2 }} />}

      {/* Tabs */}
      <Card sx={{ borderRadius: 2, boxShadow: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} sx={{ px: 2, pt: 1 }} variant="scrollable">
          <Tab icon={<TrendingUp />} label="Overview" />
          <Tab icon={<BarChartIcon />} label="Page Types" />
          <Tab icon={<Language />} label="Traffic Sources" />
          <Tab icon={<Public />} label="Geography" />
          <Tab icon={<Devices />} label="Devices" />
          <Tab icon={<Email />} label="Captured Emails" />
          <Tab icon={<List />} label="Top Pages" />
          {/* <Tab icon={<Person />} label="Visitors" /> */}
          {selectedEmail && <Tab icon={<Person />} label="User Journey" />}
        </Tabs>
        <Divider />

        <CardContent>
          {/* Overview Tab */}
          {activeTab === 0 && (
            <Grid container spacing={3}>
              <Grid item xs={12} lg={8}>


                <Card sx={{ mb: 3, borderRadius: 2, boxShadow: 3 }}>
        <CardHeader title="Page Views Over Time" />
        <CardContent>
          {data.timeSeries.length > 0 ? (
            <ResponsiveContainer width="100%" height={400}>
              <AreaChart data={data.timeSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                <XAxis 
                  dataKey="period" 
                  tick={{ fontSize: 12 }}
                  angle={-45}
                  textAnchor="end"
                  height={80}
                />
                <YAxis />
                <Tooltip />
                <Area 
                  type="monotone" 
                  dataKey="count" 
                  stroke="#8884d8" 
                  fill="#8884d8" 
                  fillOpacity={0.3} 
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
              <Typography variant="h6" color="text.secondary">
                No data available for the selected time period
              </Typography>
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card sx={{ borderRadius: 2, boxShadow: 3 }}>
        <CardHeader title="Detailed View Data" />
        <CardContent>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Time Period</TableCell>
                  <TableCell align="right">Page Views</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.timeSeries.map((row) => (
                  <TableRow key={row.period}>
                    <TableCell component="th" scope="row">
                      {row.period}
                    </TableCell>
                    <TableCell align="right">{formatNumber(row.count)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

              
              
              
              
              
              
              </Grid>



              <Grid item xs={12} lg={4}>
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardHeader title="Top Pages" />
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={data.pageTypes.slice(0, 5)}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ name, value }) => `${name.split('_')[0]}: ${formatNumber(value)}`}
                        >
                          {data.pageTypes.slice(0, 5).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={getEventTypeColor(entry.name)} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>
              
              {/* Engagement Metrics */}
              {/* <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardHeader title="Engagement Metrics" />
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-around', textAlign: 'center' }}>
                      <Box>
                        <Typography variant="h4" color="primary">
                          {data.engagementMetrics._avg?.duration ? Math.round(data.engagementMetrics._avg.duration) : 0}s
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Avg. Duration
                        </Typography>
                      </Box>
                      <Box>
                        <Typography variant="h4" color="primary">
                          {data.engagementMetrics._avg?.scrollDepth ? Math.round(data.engagementMetrics._avg.scrollDepth) : 0}%
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Avg. Scroll Depth
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid> */}
              
              {/* Device Breakdown */}
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardHeader title="Device Distribution" />
                  <CardContent>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={data.deviceBreakdown}
                          cx="50%"
                          cy="50%"
                          outerRadius={60}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${formatNumber(value)}`}
                        >
                          {data.deviceBreakdown.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {/* Page Types Tab */}
          {activeTab === 1 && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardHeader title="Page Types Distribution" />
                  <CardContent>
                    <ResponsiveContainer width="100%" height={400}>
                      <PieChart>
                        <Pie
                          data={data.pageTypes}
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${formatNumber(value)}`}
                        >
                          {data.pageTypes.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={getEventTypeColor(entry.name)} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardHeader title="Page Types Breakdown" />
                  <CardContent>
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>Page Type</TableCell>
                            <TableCell align="right">Views</TableCell>
                            <TableCell align="right">%</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {data.pageTypes.map((row) => (
                            <TableRow key={row.name}>
                              <TableCell>
                                <Chip 
                                  label={row.name} 
                                  size="small" 
                                  sx={{ 
                                    backgroundColor: getEventTypeColor(row.name),
                                    color: 'white'
                                  }} 
                                />
                              </TableCell>
                              <TableCell align="right">{formatNumber(row.value)}</TableCell>
                              <TableCell align="right">
                                {((row.value / getTotalViews()) * 100).toFixed(1)}%
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {/* Traffic Sources Tab */}
          {activeTab === 2 && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardHeader title="Traffic Sources" />
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={data.trafficSources}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
                        <XAxis dataKey="name" />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="value" fill="#8884d8" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardHeader title="Source Breakdown" />
                  <CardContent>
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Source</TableCell>
                            <TableCell align="right">Views</TableCell>
                            <TableCell align="right">%</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {data.trafficSources.slice(0, 8).map((row) => (
                            <TableRow key={row.name}>
                              <TableCell>{row.name}</TableCell>
                              <TableCell align="right">{formatNumber(row.value)}</TableCell>
                              <TableCell align="right">
                                {((row.value / getTotalViews()) * 100).toFixed(1)}%
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {/* Geography Tab */}
          {activeTab === 3 && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardHeader title="Top Countries" />
                  <CardContent>
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>Country</TableCell>
                            <TableCell align="right">Views</TableCell>
                            <TableCell align="right">%</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {data.geoDistribution.slice(0, 10).map((row) => (
                            <TableRow key={row.name}>
                              <TableCell>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                  <Public sx={{ mr: 1, color: 'text.secondary' }} />
                                  {row.name}
                                </Box>
                              </TableCell>
                              <TableCell align="right">{formatNumber(row.value)}</TableCell>
                              <TableCell align="right">
                                {((row.value / getTotalViews()) * 100).toFixed(1)}%
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardHeader title="Geographic Distribution" />
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={data.geoDistribution.slice(0, 5)}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${formatNumber(value)}`}
                        >
                          {data.geoDistribution.slice(0, 5).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {/* Devices Tab */}
          {activeTab === 4 && (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardHeader title="Device Breakdown" />
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={data.deviceBreakdown}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ name, value }) => `${name}: ${formatNumber(value)}`}
                        >
                          {data.deviceBreakdown.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardHeader title="Device Types" />
                  <CardContent>
                    {data.deviceBreakdown.map((device) => (
                      <Box key={device.name} sx={{ mb: 2 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            {getDeviceIcon(device.name)}
                            <Typography variant="body1" sx={{ ml: 1 }}>
                              {device.name}
                            </Typography>
                          </Box>
                          <Typography variant="body1" fontWeight="bold">
                            {formatNumber(device.value)} ({((device.value / getTotalViews()) * 100).toFixed(1)}%)
                          </Typography>
                        </Box>
                      </Box>
                    ))}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {/* Captured Emails Tab */}
          {activeTab === 5 && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardHeader 
                    title="Captured Emails" 
                    subheader={`${formatNumber(data.emails.total)} emails captured`}
                  />
                  <CardContent>
                    <TableContainer>
                      <Table>
                        <TableHead>
                          <TableRow>
                            <TableCell>Email</TableCell>
                            <TableCell>First Seen</TableCell>
                            <TableCell>Last Event</TableCell>
                            <TableCell>Actions</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {data.emails.emails.map((row) => (
                            <TableRow key={row.email} hover>
                              <TableCell>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                  <Avatar sx={{ width: 32, height: 32, mr: 2, bgcolor: getEventTypeColor(row.eventType) }}>
                                    <Person />
                                  </Avatar>
                                  {row.email}
                                </Box>
                              </TableCell>
                              <TableCell>
                                {row.createdAt ? new Date(row.createdAt).toLocaleDateString() : 'N/A'}
                              </TableCell>
                              <TableCell>
                                <Chip 
                                  label={row.eventType || 'N/A'} 
                                  size="small" 
                                  sx={{ 
                                    backgroundColor: getEventTypeColor(row.eventType),
                                    color: 'white'
                                  }} 
                                />
                              </TableCell>
                              <TableCell>
                                <IconButton 
                                  size="small" 
                                  onClick={() => fetchUserJourney(row.email)}
                                  color="primary"
                                  sx={{ backgroundColor: '#f0f7ff' }}
                                >
                                  <Visibility />
                                </IconButton>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
                      <Pagination 
                        count={data.emails.totalPages} 
                        page={emailPage} 
                        onChange={handleEmailPageChange} 
                        color="primary" 
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {activeTab === 6 && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardHeader title="Top Recurring Visitors (by email)" />
                  <CardContent>
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>Email</TableCell>
                            <TableCell align="right">Days Active</TableCell>
                            <TableCell align="right">Total Page Views</TableCell>
                            <TableCell>First Seen</TableCell>
                            <TableCell>Last Seen</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {(data.loyalty || []).slice(0, 20).map(row => (
                            <TableRow key={row.email} hover>
                              <TableCell>{row.email}</TableCell>
                              <TableCell align="right">{row.daysActive}</TableCell>
                              <TableCell align="right">{row.totalPageViews}</TableCell>
                              <TableCell>{row.firstSeen ? new Date(row.firstSeen).toLocaleString() : '—'}</TableCell>
                              <TableCell>{row.lastSeen ? new Date(row.lastSeen).toLocaleString() : '—'}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {/* Top Pages Tab */}
          {activeTab === 7 && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardHeader title="Top Pages by Views" />
                  <CardContent>
                    <ResponsiveContainer width="100%" height={400}>
                      <BarChart
                        data={data.topPages}
                        layout="vertical"
                        margin={{ top: 5, right: 30, left: 100, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis type="number" />
                        <YAxis 
                          type="category" 
                          dataKey="name" 
                          tick={{ fontSize: 12 }}
                          width={90}
                        />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="value" fill="#8884d8" name="Page Views" />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}

          {/* User Journey Tab */}
          {activeTab === 8 && selectedEmail && (
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <Card variant="outlined" sx={{ borderRadius: 2 }}>
                  <CardHeader 
                    title={`User Journey: ${selectedEmail}`}
                    action={
                      <IconButton onClick={() => setActiveTab(5)}>
                        ← Back to Emails
                      </IconButton>
                    }
                  />
                  <CardContent>
                    {data.userJourney.length > 0 ? (
                      <TableContainer>
                        <Table>
                          <TableHead>
                            <TableRow>
                              <TableCell>Timestamp</TableCell>
                              <TableCell>Event Type</TableCell>
                              <TableCell>Page</TableCell>
                              <TableCell>Duration</TableCell>
                              <TableCell>Scroll Depth</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {data.userJourney.map((event, index) => (
                              <TableRow key={index}>
                                <TableCell>
                                  {event.createdAt ? new Date(event.createdAt).toLocaleString() : 'N/A'}
                                </TableCell>
                                <TableCell>
                                  <Chip 
                                    label={event.eventType} 
                                    size="small" 
                                    sx={{ 
                                      backgroundColor: getEventTypeColor(event.eventType),
                                      color: 'white'
                                    }} 
                                  />
                                </TableCell>
                                <TableCell>
                                  {event.slug || event.url || 'N/A'}
                                </TableCell>
                                <TableCell>
                                  {event.duration ? `${event.duration}s` : 'N/A'}
                                </TableCell>
                                <TableCell>
                                  {event.scrollDepth ? `${event.scrollDepth}%` : 'N/A'}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    ) : (
                      <Typography variant="body1" align="center" sx={{ py: 4 }}>
                        No user journey data available for this email in the selected date range.
                      </Typography>
                    )}
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default AnalyticsDashboard;