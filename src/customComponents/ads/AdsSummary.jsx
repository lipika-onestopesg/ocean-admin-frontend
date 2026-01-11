import { useEffect, useMemo, useState, useCallback } from "react";
import { Link, useHistory } from "react-router-dom";
import {
  Box, Button, Chip, TextField, MenuItem, Stack, Typography, IconButton, Tooltip, Snackbar
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { Skeleton } from "@/components/ui/skeleton";
import { axiosToken } from "@/lib/utils";
import RefreshIcon from "@mui/icons-material/Refresh";
import TuneIcon from "@mui/icons-material/Tune";
import ScaleIcon from "@mui/icons-material/Scale";

const API_BASE = "/advertisments";

const AD_TYPES = ["BANNER", "SIDEBAR", "INLINE"];

export default function AdsSummary() {
  const history = useHistory();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");
  const [adType, setAdType] = useState("");
  const [isActive, setIsActive] = useState("");
  const [pageSize, setPageSize] = useState(10);
  const [snack, setSnack] = useState("");

  const fetchAds = useCallback(async () => {
    try {
      setErr("");
      setLoading(true);
      const params = new URLSearchParams();
      if (q) params.append("q", q);
      if (adType) params.append("adType", adType);
      if (isActive) params.append("isActive", isActive);
      params.append("limit", 200); // load a chunk; MUI handles client pagination
      const res = await axiosToken.get(`${API_BASE}/ads?${params.toString()}`);
      
      setRows((res.data?.items))
    } catch (e) {
      setErr("Failed to fetch ads");
    } finally {
      setLoading(false);
    }
  }, [q, adType, isActive]);

  useEffect(() => { fetchAds(); }, [fetchAds]);

  const onActivateToggle = async (row) => {
    try {
      const path = row.isActive ? "deactivate" : "activate";
      await axiosToken.put(`${API_BASE}/ads/${row.id}/${path}`);
      setRows(prev => prev.map(r => r.id === row.id ? { ...r, isActive: !row.isActive } : r));
      setSnack(`Ad ${row.isActive ? "deactivated" : "activated"}`);
    } catch (e) {
      setSnack("Action failed");
    }
  };

  const onUpdateWeight = async (row) => {
    const w = prompt("Set priority weight (integer ≥1):", String(row.priorityWeight ?? 1));
    if (!w) return;
    const n = parseInt(w, 10);
    if (isNaN(n) || n < 1) {
      setSnack("Invalid weight");
      return;
    }
    try {
      await axiosToken.put(`${API_BASE}/ads/${row.id}/weight`, { priorityWeight: n });
      setRows(prev => prev.map(r => r.id === row.id ? { ...r, priorityWeight: n } : r));
      setSnack("Weight updated");
    } catch (e) {
      setSnack("Update failed");
    }
  };

  const columns = useMemo(() => ([
    { field: "updatedAt", headerName: "Updated", width: 130, valueGetter: (p) => (p)?.split("T")[0] },
    { field: "title", headerName: "Title", width: 220 },
    { field: "campaignName", headerName: "Campaign", width: 160 },
    {
      field: "adType", headerName: "Type", width: 120,
      renderCell: (p) => <Chip size="small" label={p.value} />
    },
    {
      field: "isActive", headerName: "Active", width: 110,
      renderCell: (p) => (
        <Chip
          size="small"
          color={p.value ? "success" : "default"}
          label={p.value ? "Active" : "Paused"}
        />
      )
    },
    {
      field: "priorityWeight", headerName: "Weight", width: 100,
      renderCell: (p) => (
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="body2">{p.value ?? 1}</Typography>
          <Tooltip title="Update weight">
            <IconButton size="small" onClick={() => onUpdateWeight(p.row)}>
              <ScaleIcon fontSize="inherit" />
            </IconButton>
          </Tooltip>
        </Stack>
      )
    },
    { field: "impressions", headerName: "Impr", width: 90 },
    { field: "clicks", headerName: "Clicks", width: 90 },
    {
      field: "ctr", headerName: "CTR%", width: 90,
      renderCell: (p) => {
        const i = p?.row?.impressions || 0, c = p?.row?.clicks || 0;
        return i > 0 ? ((c / i) * 100).toFixed(2) : "0.00";
      }
    },
    {
      field: "action", headerName: "Action", width: 300,
      sortable: false, filterable: false,
      renderCell: (params) => {
        const r = params.row;
        return (
          <Stack direction="row" spacing={1} mt={1}>
            <Button
              size="small" variant="outlined" 
              onClick={() => history.push(`/ads/${r.id}`)}
            >
              Edit
            </Button>
            <Button
              size="small" variant="outlined" 
              onClick={() => history.push(`/ads/${r.id}/analytics`)}
            >
              Analytics
            </Button>
            <Button
              size="small"
              color={r.isActive ? "warning" : "success"}
              variant="contained"
              
              onClick={() => onActivateToggle(r)}
            >
              {r.isActive ? "Deactivate" : "Activate"}
            </Button>
          </Stack>
        );
      }
    }
  ]), []);

  if (loading) {
    return (
      <Box p={2} width={'100%'}>
        <Stack direction="row" spacing={1} mb={2}>
          <Skeleton className="h-[40px] w-[100%]" />
          <Skeleton className="h-[40px] w-[140px]" />
          <Skeleton className="h-[40px] w-[140px]" />
        </Stack>
        <Skeleton className="h-[520px] w-full rounded-xl" />
      </Box>
    );
  }

  return (
    <Box p={2} marginLeft={0} width={'100%'}>
      <Stack direction="row" spacing={1} alignItems="center" mb={2} flexWrap="wrap">
        <Typography variant="h5" sx={{ mr: 1 }}>Advertisements</Typography>
        <Tooltip title="Refresh">
          <IconButton onClick={fetchAds}><RefreshIcon /></IconButton>
        </Tooltip>
        <Box flex={1} />
        <TextField
          size="small" placeholder="Search title / campaign / advertiser"
          value={q} onChange={(e) => setQ(e.target.value)}
          InputProps={{ endAdornment: <TuneIcon /> }}
          sx={{ minWidth: 260 }}
        />
        <TextField
          size="small" select label="Type" value={adType}
          onChange={(e) => setAdType(e.target.value)} sx={{ minWidth: 160 }}
        >
          <MenuItem value="">All</MenuItem>
          {AD_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
        </TextField>
        <TextField
          size="small" select label="Status" value={isActive}
          onChange={(e) => setIsActive(e.target.value)} sx={{ minWidth: 140 }}
        >
          <MenuItem value="">All</MenuItem>
          <MenuItem value="true">Active</MenuItem>
          <MenuItem value="false">Paused</MenuItem>
        </TextField>
        <Link to="/ads/new" style={{ textDecoration: "none" }}>
          <Button variant="contained" color="primary">Create Ad</Button>
        </Link>
      </Stack>

      {err ? (
        <Typography color="error">{err}</Typography>
      ) : (
        <DataGrid
          rows={rows}
          columns={columns}
          autoHeight
          disableRowSelectionOnClick
          initialState={{
            pagination: { paginationModel: { page: 0, pageSize } },
            sorting: { sortModel: [{ field: "updatedAt", sort: "desc" }] }
          }}
          onPaginationModelChange={(m) => setPageSize(m.pageSize)}
          pageSizeOptions={[5, 10, 20, 50]}
        />
      )}

      <Snackbar
        open={!!snack}
        autoHideDuration={2200}
        onClose={() => setSnack("")}
        message={snack}
      />
    </Box>
  );
}
