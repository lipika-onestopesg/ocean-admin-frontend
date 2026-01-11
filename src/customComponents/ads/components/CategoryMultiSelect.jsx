/* eslint-disable react/prop-types */
import { useEffect, useState } from "react";
import { Autocomplete, Chip, TextField, Stack, Typography } from "@mui/material";
import { axiosToken } from "@/lib/utils";

// Tries to fetch categories; if it fails, falls back to free-text slugs input.
export default function CategoryMultiSelect({ selectedIds = [], selectedSlugs = [], onChange }) {
  const [options, setOptions] = useState([]);
  const [useSlugsOnly, setUseSlugsOnly] = useState(false);
  const [ids, setIds] = useState(selectedIds);
  const [slugs, setSlugs] = useState(selectedSlugs);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axiosToken.get(`/categorys`);
        const opts = (res.data || []).map(c => ({ id: c.id, slug: c.slug, title: c.title }));
        setOptions(opts);
      } catch {
        setUseSlugsOnly(true);
      }
    };
    load();
  }, []);

  useEffect(() => {
    onChange({ ids, slugs });
  }, [ids, slugs]);

  if (useSlugsOnly) {
    return (
      <Stack spacing={1}>
        <Typography variant="subtitle2">Categories (slugs)</Typography>
        <Autocomplete
          multiple freeSolo options={[]}
          value={slugs}
          onChange={(_, val) => setSlugs(val)}
          renderTags={(value, getTagProps) => value.map((option, index) => (
            <Chip key={index} size="small" variant="outlined" label={option} {...getTagProps({ index })} />
          ))}
          renderInput={(params) => <TextField {...params} placeholder="Type and press Enter (e.g., environment, social)" />}
        />
      </Stack>
    );
  }

  return (
    <Stack spacing={1}>
      <Typography variant="subtitle2">Categories</Typography>
      <Autocomplete
        multiple
        options={options}
        getOptionLabel={(o) => o.title || o.slug}
        value={options.filter(o => ids.includes(o.id))}
        onChange={(_, val) => setIds(val.map(v => v.id))}
        renderInput={(params) => <TextField {...params} placeholder="Select categories" />}
      />
      <Typography variant="caption" color="text.secondary">
        If your categories endpoint is unavailable, the UI will fall back to free-text slugs.
      </Typography>
    </Stack>
  );
}
