/* eslint-disable react/prop-types */
import { useEffect, useMemo, useState } from "react";
import {
  Box, Stack, IconButton, Typography, Button, Autocomplete, TextField, Tooltip
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import { Country, State, City } from "country-state-city";

/**
 * Props:
 *  - rows: [{ country: "IN", region: "MH", city: "Mumbai" }, ...]
 *  - onChange: (normalizedRows) => void
 *
 * Internally we keep objects for better display,
 * but we always emit { country: ISO2, region: ISO2, city: name }.
 */

export default function GeoInputs({ rows = [], onChange }) {
  // Preload countries once
  const countries = useMemo(() => Country.getAllCountries(), []);

  // Internal row: { countryObj, stateObj, cityObj }
  const [list, setList] = useState(() => hydrateRows(rows, countries));

  // Re-hydrate when parent prop changes
  useEffect(() => {
    setList(hydrateRows(rows, countries));
  }, [rows, countries]);

  // Commit normalized payload upward
  const commit = (next) => {
    setList(next);
    const normalized = next.map((r) => ({
      country: r.countryObj?.isoCode || null,
      region: r.stateObj?.isoCode || null,
      city: r.cityObj?.name || null,
    }));
    onChange?.(normalized);
  };

  const add = () => commit([...list, { countryObj: null, stateObj: null, cityObj: null }]);
  const del = (i) => commit(list.filter((_, idx) => idx !== i));

  const setCountry = (i, countryObj) => {
    const next = [...list];
    next[i] = { countryObj, stateObj: null, cityObj: null }; // reset downstream
    commit(next);
  };

  const setState = (i, stateObj) => {
    const next = [...list];
    next[i] = { ...next[i], stateObj, cityObj: null }; // reset city
    commit(next);
  };

  const setCity = (i, cityObj) => {
    const next = [...list];
    next[i] = { ...next[i], cityObj };
    commit(next);
  };

  return (
    <Box sx={{ mt: 1 }}>
      <Stack direction="row" alignItems="center" spacing={1} mb={1}>
        <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>Geo Targeting</Typography>
        <Button size="small" startIcon={<AddIcon />} onClick={add}>Add Geo</Button>
        <Button
          size="small"
          onClick={() => commit([])}
          sx={{ ml: 1, textTransform: "none" }}
        >
          Clear (Global)
        </Button>
      </Stack>

      {list.length === 0 && (
        <Typography variant="caption" color="text.secondary" sx={{ mb: 1, display: "block" }}>
          No geo targeting. Leave empty to run globally.
        </Typography>
      )}

      <Stack spacing={1.5}>
        {list.map((r, i) => {
          const stateOptions = r.countryObj
            ? State.getStatesOfCountry(r.countryObj.isoCode)
            : [];

          const cityOptions =
            r.countryObj && r.stateObj
              ? City.getCitiesOfState(r.countryObj.isoCode, r.stateObj.isoCode)
              : [];

          return (
            <Stack
              key={i}
              direction={{ xs: "column", md: "row" }}
              spacing={1}
              alignItems={{ md: "center" }}
            >
              {/* Country */}
              <Autocomplete
                options={countries}
                value={r.countryObj}
                onChange={(_, val) => setCountry(i, val)}
                getOptionLabel={(o) => (o ? `${o.name} (${o.isoCode})` : "")}
                isOptionEqualToValue={(a, b) => a?.isoCode === b?.isoCode}
                renderInput={(params) => (
                  <TextField {...params} size="small" label="Country" placeholder="Start typing…" sx={{ minWidth: 230 }} />
                )}
              />

              {/* State/Region */}
              <Autocomplete
                options={stateOptions}
                value={r.stateObj}
                onChange={(_, val) => setState(i, val)}
                getOptionLabel={(o) => (o ? `${o.name}${o.isoCode ? ` (${o.isoCode})` : ""}` : "")}
                isOptionEqualToValue={(a, b) => a?.isoCode === b?.isoCode}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    size="small"
                    label="State / Region"
                    placeholder={r.countryObj ? "Select state…" : "Select country first"}
                    sx={{ minWidth: 230 }}
                  />
                )}
                disabled={!r.countryObj}
              />

              {/* City */}
              <Autocomplete
                options={cityOptions}
                value={r.cityObj}
                onChange={(_, val) => setCity(i, val)}
                getOptionLabel={(o) => (o ? o.name : "")}
                isOptionEqualToValue={(a, b) => a?.name === b?.name}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    size="small"
                    label="City"
                    placeholder={r.stateObj ? "Select city…" : "Select state first"}
                    sx={{ minWidth: 260 }}
                  />
                )}
                disabled={!r.stateObj}
              />

              <Tooltip title="Remove row">
                <IconButton onClick={() => del(i)}><DeleteIcon /></IconButton>
              </Tooltip>
            </Stack>
          );
        })}
      </Stack>
    </Box>
  );
}

/* -------- helpers ---------- */

function hydrateRows(rows, countries) {
  if (!Array.isArray(rows) || rows.length === 0) return [];
  return rows.map((r) => {
    const countryObj = r.country
      ? countries.find((c) => c.isoCode === r.country) || null
      : null;

    const stateObj =
      countryObj && r.region
        ? (State.getStatesOfCountry(countryObj.isoCode).find(
            (s) => s.isoCode === r.region
          ) || null)
        : null;

    const cityObj =
      countryObj && stateObj && r.city
        ? (City.getCitiesOfState(countryObj.isoCode, stateObj.isoCode).find(
            (ct) => ct.name.toLowerCase() === String(r.city).toLowerCase()
          ) || null)
        : null;

    return { countryObj, stateObj, cityObj };
  });
}
