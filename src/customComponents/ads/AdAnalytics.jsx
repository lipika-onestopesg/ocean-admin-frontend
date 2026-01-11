import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Box, Container, Typography, Stack, TextField,  Button, Divider
} from "@mui/material";
import { DataGrid } from "@mui/x-data-grid";
import { axiosToken } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import dayjs from "dayjs";

const API_BASE = "/advertisments";

export default function AdAnalytics() {
  const { id } = useParams(); // if present → per-ad timeseries
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState([]);
  const [series, setSeries] = useState([]);
  const [filters, setFilters] = useState({
    from: dayjs().subtract(30, "day").toISOString(),
    to: dayjs().toISOString(),
    campaign: ""
  });

  const load = async () => {
    setLoading(true);
    try {
      // summary (global, supports campaign + date range)
      const sp = new URLSearchParams();
      if (filters.from) sp.append("from", filters.from);
      if (filters.to) sp.append("to", filters.to);
      if (filters.campaign) sp.append("campaign", filters.campaign);
      const sum = await axiosToken.get(`${API_BASE}/ads/analytics/summary?${sp.toString()}`);
      setSummary(sum.data.items || sum.data || []);

      // per-ad timeseries (only when id)
      if (id) {
        const tsp = new URLSearchParams();
        if (filters.from) tsp.append("from", filters.from);
        if (filters.to) tsp.append("to", filters.to);
        tsp.append("tz", "Asia/Kolkata");
        const ts = await axiosToken.get(`${API_BASE}/ads/${id}/analytics/timeseries?${tsp.toString()}`);
        setSeries(ts.data.series || []);
      } else {
        setSeries([]);
      }
    } catch (e) {
      // swallow error → show empty
      setSummary([]);
      setSeries([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []); // initial
  const onApply = () => load();

  const sumCols = [
    { field: "adTitle", headerName: "Ad", width: 220 },
    { field: "campaignName", headerName: "Campaign", width: 160 },
    { field: "adType", headerName: "Type", width: 120 },
    { field: "impressions", headerName: "Impr", width: 110 },
    { field: "clicks", headerName: "Clicks", width: 110 },
    { field: "ctr", headerName: "CTR%", width: 100, valueFormatter: (p) => Number(p.value || 0).toFixed(2) },
    { field: "lastServedAt", headerName: "Last Served", width: 160 }
  ];

  const tsCols = [
    { field: "date", headerName: "Date", width: 130 },
    { field: "impressions", headerName: "Impr", width: 110 },
    { field: "clicks", headerName: "Clicks", width: 110 },
    { field: "ctr", headerName: "CTR%", width: 100, valueFormatter: (p) => Number(p.value || 0).toFixed(2) }
  ];

  if (loading) {
    return (
      <Container maxWidth="lg" sx={{ py: 2 }}>
        <Skeleton className="h-[30px] w-[40%]" />
        <Skeleton className="h-[420px] w-full mt-2" />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <Typography variant="h5" gutterBottom>Ad Analytics {id ? `(Ad ID: ${id})` : ""}</Typography>

      <Stack direction={{ xs: "column", md: "row" }} spacing={2} alignItems="center" mb={2}>
        <TextField
          label="From ISO" size="small" fullWidth
          value={filters.from}
          onChange={(e) => setFilters({ ...filters, from: e.target.value })}
        />
        <TextField
          label="To ISO" size="small" fullWidth
          value={filters.to}
          onChange={(e) => setFilters({ ...filters, to: e.target.value })}
        />
        <TextField
          label="Campaign" size="small" fullWidth
          value={filters.campaign}
          onChange={(e) => setFilters({ ...filters, campaign: e.target.value })}
        />
        <Button variant="contained" onClick={onApply}>Apply</Button>
      </Stack>

      <Typography variant="h6" gutterBottom>Summary</Typography>
      <Box mb={3}>
        <DataGrid
          rows={(summary || []).map((x, i) => ({ id: x.bannerId || i, ...x }))}
          columns={sumCols}
          autoHeight
          disableRowSelectionOnClick
          initialState={{
            pagination: { paginationModel: { page: 0, pageSize: 10 } },
            sorting: { sortModel: [{ field: "lastServedAt", sort: "desc" }] }
          }}
          pageSizeOptions={[5, 10, 20]}
        />
      </Box>

      {id && (
        <>
          <Divider sx={{ my: 2 }} />
          <Typography variant="h6" gutterBottom>Daily Timeseries</Typography>
          <DataGrid
            rows={(series || []).map((x, i) => ({ id: x.date || i, ...x }))}
            columns={tsCols}
            autoHeight
            disableRowSelectionOnClick
            initialState={{
              pagination: { paginationModel: { page: 0, pageSize: 15 } },
              sorting: { sortModel: [{ field: "date", sort: "asc" }] }
            }}
            pageSizeOptions={[10, 15, 30]}
          />
        </>
      )}
    </Container>
  );
}
