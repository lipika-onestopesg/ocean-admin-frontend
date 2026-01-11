import { useEffect, useMemo, useState } from "react";
import { useParams, useHistory } from "react-router-dom";
import {
  Container, Box, Typography, TextField, Button,
  MenuItem, Checkbox, FormControlLabel, Stack, Alert
} from "@mui/material";
import LoadingButton from "@mui/lab/LoadingButton";
import { LocalizationProvider, DatePicker } from "@mui/x-date-pickers";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import dayjs from "dayjs";
import { Skeleton } from "@/components/ui/skeleton";
import { axiosToken } from "@/lib/utils";

import AdImageUpload from "./components/AdImageUpload";
import GeoInputs from "./components/GeoInputs";
import CategoryMultiSelect from "./components/CategoryMultiSelect";
import { SIZE_SPECS } from "./components/AdSizeSpec";

const API_BASE = "/advertisments";
const AD_TYPES = ["BANNER", "SIDEBAR", "INLINE"];

const AdEditor = () => {
  const { id } = useParams();
  const history = useHistory();

  const isEdit = !!id && id !== "new";

  const [ad, setAd] = useState({
    title: "",
    description: "",
    imageUrl: "",
    redirectUrl: "",
    label: "Advertisement",
    adType: "BANNER",
    isActive: true,
    campaignName: "",
    advertiserName: "",
    startDate: null,
    endDate: null,
    priorityWeight: 1,
    geos: [],
    categoryIds: [],
    categorySlugs: []
  });

  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState("");
  const [btnLoader, setBtnLoader] = useState(false);
  const [imageValid, setImageValid] = useState(isEdit); // assume existing creative valid on edit

  useEffect(() => {
    if (!isEdit) {
      setLoading(false);
      return;
    }
    const fetchAd = async () => {
      try {
        setError("");
        setLoading(true);
        const res = await axiosToken.get(`${API_BASE}/ads/${id}`);
        const d = res.data;
        setAd({
          title: d.title || "",
          description: d.description || "",
          imageUrl: d.imageUrl || "",
          redirectUrl: d.redirectUrl || "",
          label: d.label || "Advertisement",
          adType: d.adType || "BANNER",
          isActive: !!d.isActive,
          campaignName: d.campaignName || "",
          advertiserName: d.advertiserName || "",
          startDate: d.startDate ? dayjs(d.startDate) : null,
          endDate: d.endDate ? dayjs(d.endDate) : null,
          priorityWeight: d.priorityWeight ?? 1,
          geos: (d.geos || []).map(g => ({
            country: g.country || "",
            region: g.region || "",
            city: g.city || ""
          })),
          categoryIds: (d.categories || []).map(c => c?.category?.id).filter(Boolean),
          categorySlugs: (d.categories || []).map(c => c?.category?.slug).filter(Boolean)
        });
        setImageValid(true);
      } catch {
        setError("Error fetching advertisement");
      } finally {
        setLoading(false);
      }
    };
    fetchAd();
  }, [id, isEdit]);

  const spec = SIZE_SPECS[ad.adType];

  const canSave = useMemo(() => {
    return (
      ad.title.trim() &&
      ad.redirectUrl.trim() &&
      ad.imageUrl.trim() &&
      ad.adType &&
      imageValid
    );
  }, [ad, imageValid]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setAd({ ...ad, [name]: value });
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setAd({ ...ad, [name]: checked });
  };

  const handleDateChange = (key) => (date) => {
    setAd({ ...ad, [key]: date });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setBtnLoader(true);
      setError("");
      if (isEdit) {
        await axiosToken.put(`${API_BASE}/ads/${id}`, {
          ...ad,
          startDate: ad.startDate ? ad.startDate.toISOString() : null,
          endDate: ad.endDate ? ad.endDate.toISOString() : null
        });
      } else {
        await axiosToken.post(`${API_BASE}/ads`, {
          ...ad,
          startDate: ad.startDate ? ad.startDate.toISOString() : null,
          endDate: ad.endDate ? ad.endDate.toISOString() : null
        });
      }
      setBtnLoader(false);
      history.push("/ads");
    } catch (err) {
      setError("Error saving advertisement");
      setBtnLoader(false);
    }
  };

  if (loading) {
    return (
      <Container className="editCourseContainer" maxWidth="xl">
        <div className="flex flex-col ml-50 space-y-3">
          <Skeleton className="h-[30px] w-full rounded-xl" />
          <div className="space-y-2">
            <Skeleton className="h-[150px] w-full" />
            <Skeleton className="h-[100px] w-full" />
          </div>
        </div>
      </Container>
    );
  }

  return (
    <div className="editCourseContainer">
      <Container maxWidth="lg">
        <Typography variant="h4" component="h1" gutterBottom>
          {isEdit ? "Edit Advertisement" : "Create Advertisement"}
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit} noValidate>
          <TextField
            margin="normal"
            fullWidth
            label="Title*"
            name="title"
            value={ad.title}
            onChange={handleChange}
            required
          />

          <TextField
            fullWidth
            label="Description"
            name="description"
            value={ad.description}
            onChange={handleChange}
            multiline
            minRows={3}
          />

          <Stack spacing={0.5} sx={{ p: 1.5, border: "1px dashed #d0d7de", borderRadius: 1, bgcolor: "#fafbfc", mt: 1 }}>
            <Typography variant="subtitle2">Required size for {ad.adType}:</Typography>
            <Typography variant="body2">
              <strong>{spec.label}</strong> • {spec.note}. Max file size: <strong>5MB</strong>. Allowed formats: JPG/PNG/WebP.
            </Typography>
            {ad.adType !== "SIDEBAR" && (
              <Typography variant="caption" color="text.secondary">
                BANNER & INLINE share the same max width (1200px). BANNER is taller; INLINE is thinner.
              </Typography>
            )}
          </Stack>

          <AdImageUpload
            value={ad.imageUrl}
            adType={ad.adType}
            sizeSpec={spec}
            onChange={(url) => setAd({ ...ad, imageUrl: url })}
            onValidityChange={setImageValid}
          />
          {!imageValid && (
            <Typography variant="caption" color="error">
              The uploaded image must be exactly {spec.label}.
            </Typography>
          )}

          <TextField
            fullWidth
            label="Redirect URL*"
            name="redirectUrl"
            value={ad.redirectUrl}
            onChange={handleChange}
            required
            sx={{ mt: 1 }}
          />

          <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ mt: 1 }}>
            <TextField select label="Label" name="label" value={ad.label} onChange={handleChange} fullWidth>
              <MenuItem value="Advertisement">Advertisement</MenuItem>
              <MenuItem value="Sponsored">Sponsored</MenuItem>
            </TextField>

            <TextField select label="Ad Type*" name="adType" value={ad.adType} onChange={handleChange} fullWidth required>
              {AD_TYPES.map(t => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>

            <TextField
              type="number"
              inputProps={{ min: 1 }}
              label="Priority Weight"
              name="priorityWeight"
              value={ad.priorityWeight}
              onChange={handleChange}
              fullWidth
            />
          </Stack>

          <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ mt: 1 }}>
            <TextField label="Campaign Name" name="campaignName" value={ad.campaignName} onChange={handleChange} fullWidth />
            <TextField label="Advertiser Name" name="advertiserName" value={ad.advertiserName} onChange={handleChange} fullWidth />
          </Stack>

          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Stack direction={{ xs: "column", md: "row" }} spacing={2} sx={{ mt: 1 }}>
              <DatePicker
                label="Start Date"
                value={ad.startDate}
                onChange={handleDateChange("startDate")}
              />
              <DatePicker
                label="End Date"
                value={ad.endDate}
                onChange={handleDateChange("endDate")}
              />
            </Stack>
          </LocalizationProvider>

          <FormControlLabel
            sx={{ mt: 1 }}
            control={<Checkbox name="isActive" checked={ad.isActive} onChange={handleCheckboxChange} />}
            label="Active"
          />

          <CategoryMultiSelect
            selectedIds={ad.categoryIds}
            selectedSlugs={ad.categorySlugs}
            onChange={({ ids, slugs }) => setAd({ ...ad, categoryIds: ids, categorySlugs: slugs })}
          />

          <GeoInputs
            rows={ad.geos}
            onChange={(rows) => setAd({ ...ad, geos: rows })}
          />

          <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
            <Button variant="outlined" onClick={() => history.push("/ads")}>Cancel</Button>
            {btnLoader ? (
              <LoadingButton className="w-full h-[40px]" loading variant="contained">
                Submit
              </LoadingButton>
            ) : (
              <Button type="submit" variant="contained" disabled={!canSave}>
                {isEdit ? "Update Advertisement" : "Create Advertisement"}
              </Button>
            )}
          </Stack>
        </Box>
      </Container>

      <Container>
        <div className="flex align-center justify-center mt-10">
          {error && <Typography className="mt-50" color="error">{error}</Typography>}
        </div>
      </Container>
    </div>
  );
};

export default AdEditor;
