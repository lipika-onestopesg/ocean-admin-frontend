/* eslint-disable no-unused-vars */
/* eslint-disable react/prop-types */
import { useEffect, useState, useCallback } from "react";
import "./emailLogs.css";
import {
  DataGrid,
  GridToolbar,
  GridToolbarContainer,
  GridToolbarExport,
  GridToolbarFilterButton,
  GridToolbarColumnsButton,
  GridToolbarDensitySelector,
} from "@mui/x-data-grid";
import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  TextField,
  Chip,
  IconButton,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Tooltip,
  Paper,
  Divider,
  Badge,
  Tabs,
  Tab,
} from "@mui/material";
import MuiAlert from "@mui/material/Alert";
import {
  WarningAmber,
  ErrorOutline,
  Replay,
  Visibility,
  Refresh,
  FilterList,
  Search,
  Close,
  Download,
  BarChart,
  Email,
  Person,
  CalendarToday,
  Description,
  Image as ImageIcon,
  Error as ErrorIcon,
  CheckCircle,
  Schedule,
  Cached,
} from "@mui/icons-material";
import { Skeleton } from "@/components/ui/skeleton";
import { axiosToken } from "../../lib/utils";
import { format, parseISO } from "date-fns";

const MAX_RETRIES = 3;

// Custom Toolbar Component
function CustomToolbar({ onRefresh, onSearch, searchText, onSearchChange, filters, onFilterChange }) {
  return (
    <GridToolbarContainer sx={{ p: 2, gap: 2, flexWrap: 'wrap' }}>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', flexGrow: 1 }}>
        <TextField
          size="small"
          placeholder="Search emails, users, errors..."
          value={searchText}
          onChange={(e) => onSearchChange(e.target.value)}
          sx={{ width: 300 }}
          InputProps={{
            startAdornment: <Search fontSize="small" sx={{ mr: 1, color: 'action.active' }} />,
            endAdornment: searchText && (
              <IconButton size="small" onClick={() => onSearchChange('')}>
                <Close fontSize="small" />
              </IconButton>
            ),
          }}
        />
        
        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Status</InputLabel>
          <Select
            value={filters.status}
            label="Status"
            onChange={(e) => onFilterChange('status', e.target.value)}
          >
            <MenuItem value="ALL">All Status</MenuItem>
            <MenuItem value="SENT">Sent</MenuItem>
            <MenuItem value="FAILED">Failed</MenuItem>
            <MenuItem value="PENDING">Pending</MenuItem>
            <MenuItem value="QUEUED">Queued</MenuItem>
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 150 }}>
          <InputLabel>Email Type</InputLabel>
          <Select
            value={filters.emailType}
            label="Email Type"
            onChange={(e) => onFilterChange('emailType', e.target.value)}
          >
            <MenuItem value="ALL">All Types</MenuItem>
            {/* Will be populated from API */}
          </Select>
        </FormControl>

        <TextField
          size="small"
          label="From Date"
          type="date"
          value={filters.startDate}
          onChange={(e) => onFilterChange('startDate', e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={{ width: 150 }}
        />

        <TextField
          size="small"
          label="To Date"
          type="date"
          value={filters.endDate}
          onChange={(e) => onFilterChange('endDate', e.target.value)}
          InputLabelProps={{ shrink: true }}
          sx={{ width: 150 }}
        />
      </Box>
      
      <Box sx={{ display: 'flex', gap: 1 }}>
        <Tooltip title="Refresh">
          <IconButton onClick={onRefresh}>
            <Refresh />
          </IconButton>
        </Tooltip>
        <GridToolbarColumnsButton />
        <GridToolbarFilterButton />
        <GridToolbarDensitySelector />
        <GridToolbarExport />
      </Box>
    </GridToolbarContainer>
  );
}

const EmailLogs = () => {
  // State
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  
  // Pagination
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 20,
  });
  const [totalRows, setTotalRows] = useState(0);
  const [emailTypes, setEmailTypes] = useState([]);
  const [statusCounts, setStatusCounts] = useState({});
  
  // Filters
  const [filters, setFilters] = useState({
    status: 'ALL',
    emailType: 'ALL',
    startDate: '',
    endDate: '',
    search: '',
  });
  
  // Dialogs
  const [imageModalOpen, setImageModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [singleEmailOpen, setSingleEmailOpen] = useState(false);
  const [retryDialogOpen, setRetryDialogOpen] = useState(false);
  const [statsDialogOpen, setStatsDialogOpen] = useState(false);
  const [bulkRetryDialogOpen, setBulkRetryDialogOpen] = useState(false);
  
  // Data
  const [imageData, setImageData] = useState(null);
  const [selectedLog, setSelectedLog] = useState(null);
  const [singleEmail, setSingleEmail] = useState("");
  const [retryEmail, setRetryEmail] = useState(null);
  const [stats, setStats] = useState(null);
  const [selectedLogs, setSelectedLogs] = useState([]);
  
  // Loading states
  const [jobLoading, setJobLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(false);
  
  // Snackbar
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  // Fetch email logs
  const fetchLogs = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);

      const params = new URLSearchParams({
        page: (paginationModel.page + 1).toString(),
        pageSize: paginationModel.pageSize.toString(),
        ...(filters.status !== 'ALL' && { status: filters.status }),
        ...(filters.emailType !== 'ALL' && { emailType: filters.emailType }),
        ...(filters.startDate && { startDate: filters.startDate }),
        ...(filters.endDate && { endDate: filters.endDate }),
        ...(filters.search && { search: filters.search }),
      });

      const res = await axiosToken.get(`/emailLogs?${params}`);
      
      setLogs(res.data.data || []);
      setTotalRows(res.data.total || 0);
      setEmailTypes(res.data.emailTypes || []);
      setStatusCounts(res.data.statusCounts || {});
      setRetryCount(0);
    } catch (err) {
      console.error("Error fetching logs:", err);
      if (retryCount < MAX_RETRIES) {
        setRetryCount((prev) => prev + 1);
        setTimeout(() => fetchLogs(), 1000 * retryCount);
      } else {
        setError(true);
        showSnackbar("Failed to fetch email logs. Please try again.", "error");
      }
    } finally {
      setLoading(false);
    }
  }, [paginationModel, filters, retryCount]);

  // Fetch statistics
  const fetchStats = async () => {
    try {
      setStatsLoading(true);
      const params = new URLSearchParams({
        ...(filters.startDate && { startDate: filters.startDate }),
        ...(filters.endDate && { endDate: filters.endDate }),
      });
      
      const res = await axiosToken.get(`/emailLogs/stats/summary?${params}`);
      setStats(res.data.data);
    } catch (err) {
      console.error("Error fetching stats:", err);
      showSnackbar("Failed to fetch statistics", "error");
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
    fetchStats();
  }, [fetchLogs]);

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPaginationModel(prev => ({ ...prev, page: 0 }));
  };

  const handlePaginationModelChange = (newModel) => {
    setPaginationModel(newModel);
  };

  const openDetailModal = async (id) => {
    try {
      const res = await axiosToken.get(`/emailLogs/${id}`);
      setSelectedLog(res.data);
      setDetailModalOpen(true);
    } catch (err) {
      console.error(err);
      showSnackbar("Unable to load email log details", "error");
    }
  };

  const openImageModal = async (id) => {
    try {
      const res = await axiosToken.get(`/emailLogs/${id}/image`);
      setImageData(res.data);
      setImageModalOpen(true);
    } catch (err) {
      console.error(err);
      showSnackbar("Unable to load email image", "error");
    }
  };

  // API Actions
  const triggerEmailJob = async () => {
    try {
      setJobLoading(true);
      await axiosToken.post("/startEmailJob");
      setConfirmOpen(false);
      showSnackbar("Email job triggered successfully");
      fetchLogs();
      fetchStats();
    } catch (err) {
      console.error(err);
      showSnackbar("Failed to trigger email job", "error");
    } finally {
      setJobLoading(false);
    }
  };

  const triggerSingleEmail = async () => {
    try {
      setJobLoading(true);
      await axiosToken.post("/startEmailJob", {
        email: singleEmail.trim(),
      });
      setSingleEmailOpen(false);
      setSingleEmail("");
      showSnackbar("Email triggered successfully for this user");
      fetchLogs();
      fetchStats();
    } catch (err) {
      console.error(err);
      showSnackbar("Failed to trigger email for this user", "error");
    } finally {
      setJobLoading(false);
    }
  };

  const retryFailedEmail = async () => {
    try {
      setJobLoading(true);
      axiosToken.post("/startEmailJob", {
        email: retryEmail?.email,
        id: retryEmail?.id,
      });
      
      await axiosToken.post("/emailLogs/update", {
        id: retryEmail?.id,
        status: "PENDING"
      });

      setRetryDialogOpen(false);
      setRetryEmail(null);
      showSnackbar("Email retry queued successfully");
      fetchLogs();
      fetchStats();
      // if (res.data.success === true) {
        
      // } else {
      //   showSnackbar("Retry email job failed!", "error");
      // }      
    } catch (err) {
      console.error(err);
      showSnackbar("Failed to retry email", "error");
    } finally {
      setJobLoading(false);
    }
  };

  const retryBulkFailedEmails = async () => {
    try {
      setJobLoading(true);
      const failedEmails = selectedLogs
        .filter(log => log.status === 'FAILED')
        .map(log => log.email);
      
      if (failedEmails.length === 0) {
        showSnackbar("No failed emails selected", "warning");
        return;
      }

      await axiosToken.post("/startEmailJob", {
        emails: failedEmails
      });
      
      // Update statuses
      await axiosToken.post("/emailLogs/bulk-update", {
        ids: selectedLogs.map(log => log.id),
        status: "SENT"
      });
      
      setBulkRetryDialogOpen(false);
      setSelectedLogs([]);
      showSnackbar(`Queued ${failedEmails.length} emails for retry`);
      fetchLogs();
      fetchStats();
    } catch (err) {
      console.error(err);
      showSnackbar("Failed to retry emails", "error");
    } finally {
      setJobLoading(false);
    }
  };

  // Table columns
  const columns = [
    {
      field: "sentAt",
      headerName: "Sent On",
      width: 160,
      valueGetter: (value) => value ? format(parseISO(value), 'MMM dd, yyyy HH:mm') : '-',
    },
    { 
      field: "email", 
      headerName: "Email", 
      width: 250,
      renderCell: (params) => (
        <Tooltip title={params.value}>
          <span className="truncate-text">{params.value}</span>
        </Tooltip>
      ),
    },
    { 
      field: "emailType", 
      headerName: "Type", 
      width: 140,
      renderCell: (params) => (
        <Chip
          label={params.value || 'Unknown'}
          size="small"
          color="primary"
          variant="outlined"
        />
      ),
    },
    {
      field: "status",
      headerName: "Status",
      width: 120,
      renderCell: (params) => {
        const getStatusConfig = (status) => {
          const configs = {
            SENT: { color: 'success', icon: <CheckCircle fontSize="small" /> },
            FAILED: { color: 'error', icon: <ErrorIcon fontSize="small" /> },
            PENDING: { color: 'warning', icon: <Schedule fontSize="small" /> },
            QUEUED: { color: 'info', icon: <Cached fontSize="small" /> },
          };
          return configs[status] || { color: 'default', icon: null };
        };
        
        const config = getStatusConfig(params.value);
        return (
          <Chip
            icon={config.icon}
            label={params.value}
            color={config.color}
            size="small"
            variant="filled"
            sx={{ fontWeight: 500 }}
          />
        );
      },
    },
    {
      field: "user",
      headerName: "User",
      width: 200,
      valueGetter: (value) => value?.name || '-',
      renderCell: (params) => (
        <div>
          <div>{params.row.user?.name || '-'}</div>
          {params.row.user?.email && (
            <div className="text-xs text-gray-500 truncate">{params.row.user.email}</div>
          )}
        </div>
      ),
    },
    {
      field: "error",
      headerName: "Error",
      width: 120,
      renderCell: (params) => (
        params.row.status === 'FAILED' && params.row.error ? (
          <Tooltip title={params.row.error}>
            <Chip
              label="Error"
              color="error"
              size="small"
              variant="outlined"
              icon={<ErrorOutline />}
            />
          </Tooltip>
        ) : null
      ),
    },
    {
      field: "actions",
      headerName: "Actions",
      width: 250,
      sortable: false,
      renderCell: (params) => (
        <div className="flex gap-2">
          <Tooltip title="View Details">
            <IconButton
              size="small"
              onClick={() => openDetailModal(params.row.id)}
              color="primary"
            >
              <Visibility fontSize="small" />
            </IconButton>
          </Tooltip>
          
          <Tooltip title="View Image">
            <IconButton
              size="small"
              onClick={() => openImageModal(params.row.id)}
              color="secondary"
            >
              <ImageIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          
          {params.row.status === 'FAILED' && (
            <Tooltip title="Retry Email">
              <IconButton
                size="small"
                onClick={() => {
                  setRetryEmail(params.row);
                  setRetryDialogOpen(true);
                }}
                color="error"
              >
                <Replay fontSize="small" />
              </IconButton>
            </Tooltip>
          )}
        </div>
      ),
    },
  ];

  // Loading skeleton
  if (loading && logs.length === 0) {
    return (
      <div className="emailLogsContainer space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-[600px] w-full rounded-xl" />
      </div>
    );
  }

  return (
    <div className="emailLogsContainer">
      {/* Header with Stats */}
      <Paper elevation={0} sx={{ p: 3, mb: 3, borderRadius: 2, bgcolor: 'background.default' }}>
        <div className="flex justify-between items-center mb-4">
          <Typography variant="h5" fontWeight="bold">
            Email Logs
            {totalRows > 0 && (
              <Typography variant="body2" color="text.secondary" component="span" sx={{ ml: 2 }}>
                ({totalRows.toLocaleString()} total emails)
              </Typography>
            )}
          </Typography>
          
          <div className="flex gap-2">
            <Button
              variant="outlined"
              startIcon={<BarChart />}
              onClick={() => setStatsDialogOpen(true)}
            >
              View Stats
            </Button>
            
            <Button
              variant="contained"
              color="primary"
              startIcon={<Refresh />}
              onClick={fetchLogs}
            >
              Refresh
            </Button>
          </div>
        </div>

        {/* Stats Summary */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
            <Card variant="outlined">
              <CardContent className="text-center">
                <Typography color="text.secondary" gutterBottom>
                  Total Emails
                </Typography>
                <Typography variant="h4" color="primary">
                  {stats.total?.toLocaleString() || 0}
                </Typography>
              </CardContent>
            </Card>
            
            <Card variant="outlined">
              <CardContent className="text-center">
                <Typography color="text.secondary" gutterBottom>
                  Success Rate
                </Typography>
                <Typography variant="h4" color="success.main">
                  {stats.successRate}%
                </Typography>
              </CardContent>
            </Card>
            
            <Card variant="outlined">
              <CardContent className="text-center">
                <Typography color="text.secondary" gutterBottom>
                  Sent
                </Typography>
                <Typography variant="h4" color="success.main">
                  {stats.sent?.toLocaleString() || 0}
                </Typography>
              </CardContent>
            </Card>
            <Card variant="outlined">
              <CardContent className="text-center">
                <Typography color="text.info" gutterBottom>
                  Pending
                </Typography>
                <Typography variant="h4" color="success.main">
                  {stats.pending?.toLocaleString() || 0}
                </Typography>
              </CardContent>
            </Card>
            <Card variant="outlined">
              <CardContent className="text-center">
                <Typography color="text.secondary" gutterBottom>
                  Failed
                </Typography>
                <Typography variant="h4" color="error.main">
                  {stats.failed?.toLocaleString() || 0}
                </Typography>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Status Filter Chips */}
        <div className="flex flex-wrap gap-2 mb-4">
          <Chip
            label="All"
            clickable
            color={filters.status === 'ALL' ? 'primary' : 'default'}
            onClick={() => handleFilterChange('status', 'ALL')}
          />
          {Object.entries(statusCounts).map(([status, count]) => (
            <Chip
              key={status}
              label={`${status}: ${count}`}
              clickable
              color={filters.status === status ? 'primary' : 'default'}
              onClick={() => handleFilterChange('status', status)}
            />
          ))}
        </div>
      </Paper>

      {/* Action Buttons */}
      <div className="emailLogsActions mb-4">
        <Button
          variant="contained"
          color="warning"
          onClick={() => setConfirmOpen(true)}
          startIcon={<WarningAmber />}
          sx={{ mr: 2 }}
        >
          Trigger All Emails
        </Button>

        <Button
          variant="outlined"
          onClick={() => setSingleEmailOpen(true)}
          startIcon={<Email />}
          sx={{ mr: 2 }}
        >
          Send to Specific User
        </Button>

        {/* {selectedLogs.length > 0 && (
          <Button
            variant="contained"
            color="error"
            onClick={() => setBulkRetryDialogOpen(true)}
            startIcon={<Replay />}
          >
            Retry Selected ({selectedLogs.filter(l => l.status === 'FAILED').length})
          </Button>
        )} */}
      </div>

      {/* Data Grid */}
      {error ? (
        <div className="errorBox">
          <Typography color="error" variant="h6" gutterBottom>
            Error while fetching email logs.
          </Typography>
          <Button variant="outlined" onClick={fetchLogs}>
            Retry
          </Button>
        </div>
      ) : (
        <div className="emailLogsGrid">
          <DataGrid
            rows={logs}
            columns={columns}
            getRowId={(row) => row.id}
            loading={loading}
            disableRowSelectionOnClick={false}
            checkboxSelection
            onRowSelectionModelChange={(ids) => {
              const selectedRows = logs.filter(row => ids.includes(row.id));
              setSelectedLogs(selectedRows);
            }}
            pagination
            paginationMode="server"
            rowCount={totalRows}
            pageSizeOptions={[10, 20, 50, 100]}
            paginationModel={paginationModel}
            onPaginationModelChange={handlePaginationModelChange}
            slots={{
              toolbar: () => (
                <CustomToolbar
                  onRefresh={fetchLogs}
                  onSearchChange={(value) => handleFilterChange('search', value)}
                  searchText={filters.search}
                  filters={filters}
                  onFilterChange={handleFilterChange}
                />
              ),
            }}
            slotProps={{
              toolbar: {
                showQuickFilter: true,
              },
            }}
            sx={{
              '& .truncate-text': {
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              },
            }}
          />
        </div>
      )}

      {/* ================= MODALS ================= */}

      {/* Email Detail Modal */}
      <Dialog 
        open={detailModalOpen} 
        onClose={() => setDetailModalOpen(false)} 
        maxWidth="md" 
        fullWidth
      >
        <DialogTitle>
          Email Log Details
          {selectedLog?.status === 'FAILED' && (
            <Chip
              label="FAILED"
              color="error"
              size="small"
              sx={{ ml: 2 }}
            />
          )}
        </DialogTitle>
        <DialogContent dividers>
          {selectedLog && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Typography variant="subtitle2" color="text.secondary">Email</Typography>
                  <Typography>{selectedLog.email}</Typography>
                </div>
                <div>
                  <Typography variant="subtitle2" color="text.secondary">Status</Typography>
                  <Chip
                    label={selectedLog.status}
                    color={selectedLog.status === 'SENT' ? 'success' : 
                           selectedLog.status === 'FAILED' ? 'error' : 'warning'}
                    size="small"
                  />
                </div>
                <div>
                  <Typography variant="subtitle2" color="text.secondary">Sent At</Typography>
                  <Typography>
                    {format(parseISO(selectedLog.sentAt), 'PPP p')}
                  </Typography>
                </div>
                <div>
                  <Typography variant="subtitle2" color="text.secondary">Email Type</Typography>
                  <Typography>{selectedLog.emailType || 'Unknown'}</Typography>
                </div>
              </div>

              <Divider />

              <div>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  User Information
                </Typography>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Typography variant="body2">Name: {selectedLog.user?.name || '-'}</Typography>
                    <Typography variant="body2">Email: {selectedLog.user?.email || '-'}</Typography>
                  </div>
                  <div>
                    <Typography variant="body2">
                      User ID: {selectedLog.userId}
                    </Typography>
                  </div>
                </div>
              </div>

              {selectedLog.error && (
                <div>
                  <Typography variant="subtitle2" color="error" gutterBottom>
                    Error Details
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 2, bgcolor: 'error.light' }}>
                    <Typography variant="body2" className="whitespace-pre-wrap">
                      {selectedLog.error}
                    </Typography>
                  </Paper>
                </div>
              )}

              {selectedLog.emailResponse && (
                <div>
                  <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                    Email Service Response
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Box
                      component="pre"
                      sx={{
                        fontFamily: "Menlo, Monaco, Consolas, monospace",
                        fontSize: "0.85rem",
                        backgroundColor: "#0d1117",
                        color: "#c9d1d9",
                        padding: 2,
                        borderRadius: 1,
                        overflowX: "auto",
                        maxHeight: 400,
                      }}
                    >
                      {JSON.stringify(
                        typeof selectedLog.emailResponse === "string"
                          ? JSON.parse(selectedLog.emailResponse)
                          : selectedLog.emailResponse,
                        null,
                        2
                      )}
                    </Box>
                  </Paper>
                </div>
              )}

              <div>
                <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                  Additional Information
                </Typography>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Typography variant="body2">Template ID: {selectedLog.templateId}</Typography>
                    <Typography variant="body2">
                      Email Message ID: {selectedLog.emailMessageId || '-'}
                    </Typography>
                  </div>
                  <div>
                    <Typography variant="body2">
                      Created: {format(parseISO(selectedLog.createdAt), 'PPP p')}
                    </Typography>
                    <Typography variant="body2">
                      Updated: {format(parseISO(selectedLog.updatedAt), 'PPP p')}
                    </Typography>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
        <DialogActions>
          {selectedLog?.imageBucketUrl && (
            <Button
              startIcon={<ImageIcon />}
              onClick={() => {
                setDetailModalOpen(false);
                openImageModal(selectedLog.id);
              }}
            >
              View Email Image
            </Button>
          )}
          <Button onClick={() => setDetailModalOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Image Preview Modal */}
      <Dialog 
        open={imageModalOpen} 
        onClose={() => setImageModalOpen(false)} 
        maxWidth="lg" 
        fullWidth
      >
        <DialogTitle>Email Image Preview</DialogTitle>
        <DialogContent>
          {imageData && (
            <div className="space-y-4">
              <img 
                src={imageData.imageUrl} 
                alt="Email" 
                className="w-full h-auto rounded-lg border"
              />
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Typography variant="subtitle2" color="text.secondary">File Name</Typography>
                  <Typography>{imageData.fileName}</Typography>
                </div>
                <div>
                  <Typography variant="subtitle2" color="text.secondary">Content Type</Typography>
                  <Typography>{imageData.contentType}</Typography>
                </div>
                <div>
                  <Typography variant="subtitle2" color="text.secondary">Size</Typography>
                  <Typography>
                    {imageData.sizeBytes ? `${(imageData.sizeBytes / 1024).toFixed(2)} KB` : 'Unknown'}
                  </Typography>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setImageModalOpen(false)}>Close</Button>
          {imageData?.imageUrl && (
            <Button
              variant="contained"
              onClick={() => window.open(imageData.imageUrl, '_blank')}
            >
              Open in New Tab
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* Statistics Modal */}
      <Dialog 
        open={statsDialogOpen} 
        onClose={() => setStatsDialogOpen(false)} 
        maxWidth="lg" 
        fullWidth
      >
        <DialogTitle>Email Statistics</DialogTitle>
        <DialogContent>
          {statsLoading ? (
            <div className="flex justify-center p-8">
              <CircularProgress />
            </div>
          ) : stats ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="text-center">
                    <Typography color="text.secondary">Total</Typography>
                    <Typography variant="h4">{stats.total}</Typography>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="text-center">
                    <Typography color="text.secondary">Success Rate</Typography>
                    <Typography variant="h4" color="success.main">
                      {stats.successRate}%
                    </Typography>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="text-center">
                    <Typography color="text.secondary">Sent</Typography>
                    <Typography variant="h4" color="success.main">
                      {stats.sent}
                    </Typography>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="text-center">
                    <Typography color="text.secondary">Failed</Typography>
                    <Typography variant="h4" color="error.main">
                      {stats.failed}
                    </Typography>
                  </CardContent>
                </Card>
              </div>

              {stats.recentFailures && stats.recentFailures.length > 0 && (
                <div>
                  <Typography variant="h6" gutterBottom>
                    Recent Failures ({stats.recentFailures.length})
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    {stats.recentFailures.map((failure) => (
                      <div key={failure.id} className="mb-2 pb-2 border-b last:border-0">
                        <Typography variant="body2">
                          {failure.email}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {format(parseISO(failure.sentAt), 'PPp')}
                        </Typography>
                        {failure.error && (
                          <Typography variant="caption" color="error" display="block">
                            {failure.error}
                          </Typography>
                        )}
                      </div>
                    ))}
                  </Paper>
                </div>
              )}

              {stats.byEmailType && stats.byEmailType.length > 0 && (
                <div>
                  <Typography variant="h6" gutterBottom>
                    Distribution by Email Type
                  </Typography>
                  <div className="space-y-2">
                    {stats.byEmailType.map((type) => (
                      <div key={type.emailType} className="flex items-center justify-between">
                        <Typography variant="body2">
                          {type.emailType || 'Unknown'}
                        </Typography>
                        <Typography variant="body2" fontWeight="bold">
                          {type._count.emailType}
                        </Typography>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : null}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setStatsDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Manual Trigger Confirm */}
      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth>
        <DialogContent sx={{ textAlign: "center", pt: 4 }}>
          <ErrorOutline color="error" sx={{ fontSize: 48 }} />
          <DialogTitle sx={{ p: 0 }}>Confirm Manual Email Trigger</DialogTitle>

          <Typography color="text.secondary" paragraph>
            This will trigger emails to <strong>all eligible users</strong>.
          </Typography>

          <Typography color="error" variant="body2" paragraph>
            ⚠️ This may cause duplicate emails.
            <br />
            Proceed only if previous batch failed.
          </Typography>

          <div className="flex justify-center gap-3 mt-4">
            <Button onClick={() => setConfirmOpen(false)}>Cancel</Button>
            <Button 
              color="error" 
              variant="contained" 
              onClick={triggerEmailJob} 
              disabled={jobLoading}
            >
              {jobLoading ? "Triggering..." : "Yes, Trigger"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Single Email Trigger */}
      <Dialog open={singleEmailOpen} onClose={() => setSingleEmailOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Trigger Email to Specific User</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            label="User Email"
            type="email"
            value={singleEmail}
            onChange={(e) => setSingleEmail(e.target.value)}
            margin="normal"
          />

          <Typography variant="body2" color="text.secondary" paragraph>
            ⚠️ Email will be sent only if the user exists and is connected to a company.
          </Typography>

          <div className="flex justify-end gap-3 mt-4">
            <Button onClick={() => setSingleEmailOpen(false)}>Cancel</Button>
            <Button
              variant="contained"
              disabled={!singleEmail || jobLoading}
              onClick={triggerSingleEmail}
            >
              {jobLoading ? "Triggering..." : "Trigger Email"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Retry Single Email */}
      <Dialog open={retryDialogOpen} onClose={() => setRetryDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogContent sx={{ textAlign: "center", pt: 4 }}>
          <Replay color="error" sx={{ fontSize: 48 }} />
          <DialogTitle sx={{ p: 0 }}>Retry Failed Email</DialogTitle>

          <Typography paragraph>
            Retry email for:
            <br />
            <strong>{retryEmail?.email}</strong>
          </Typography>

          <div className="flex justify-center gap-3 mt-4">
            <Button onClick={() => setRetryDialogOpen(false)}>Cancel</Button>
            <Button 
              color="error" 
              variant="contained" 
              onClick={retryFailedEmail} 
              disabled={jobLoading}
            >
              {jobLoading ? "Retrying..." : "Retry"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk Retry Dialog */}
      <Dialog open={bulkRetryDialogOpen} onClose={() => setBulkRetryDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Retry Multiple Emails</DialogTitle>
        <DialogContent>
          <Typography paragraph>
            You are about to retry <strong>{selectedLogs.filter(l => l.status === 'FAILED').length}</strong> failed emails.
          </Typography>
          
          {selectedLogs.filter(l => l.status !== 'FAILED').length > 0 && (
            <Typography color="warning.main" variant="body2" paragraph>
              Note: {selectedLogs.filter(l => l.status !== 'FAILED').length} selected emails are not in failed status.
            </Typography>
          )}

          <div className="max-h-60 overflow-y-auto border rounded p-2 mt-2">
            {selectedLogs.slice(0, 10).map((log) => (
              <div key={log.id} className="flex items-center justify-between py-1 border-b last:border-0">
                <Typography variant="body2" className="truncate flex-1">
                  {log.email}
                </Typography>
                <Chip
                  label={log.status}
                  size="small"
                  color={log.status === 'FAILED' ? 'error' : 'default'}
                />
              </div>
            ))}
            {selectedLogs.length > 10 && (
              <Typography variant="body2" color="text.secondary" className="text-center mt-2">
                ... and {selectedLogs.length - 10} more
              </Typography>
            )}
          </div>

          <div className="flex justify-end gap-3 mt-4">
            <Button onClick={() => setBulkRetryDialogOpen(false)}>Cancel</Button>
            <Button
              color="error"
              variant="contained"
              onClick={retryBulkFailedEmails}
              disabled={jobLoading}
            >
              {jobLoading ? "Retrying..." : `Retry ${selectedLogs.filter(l => l.status === 'FAILED').length} Emails`}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <MuiAlert 
          elevation={6} 
          variant="filled" 
          severity={snackbar.severity}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          {snackbar.message}
        </MuiAlert>
      </Snackbar>
    </div>
  );
};

export default EmailLogs;