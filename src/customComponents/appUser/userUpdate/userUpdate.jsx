import { useEffect, useState } from "react";
import "./userUpdate.css";
import { axiosToken } from "@/lib/utils";
import Button from "@mui/material/Button";
import {
  Card,
  CardContent,
  Alert,
  Snackbar,
  Avatar,
  TextField,
  Box,
  Autocomplete,
} from "@mui/material";
import { Skeleton } from "@/components/ui/skeleton";

const UserUpdate = () => {
  const [companies, setCompanies] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [unlinkUser, setUnlinkUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [unlinking, setUnlinking] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [companyRes, userRes] = await Promise.all([
        axiosToken.get("/company/get-update-company"),
        axiosToken.get("/company/get-update-user"),
      ]);
      setCompanies(companyRes.data);
      setUsers(userRes.data);
    } catch (err) {
      setError("Failed to load data");
      setSnackbarOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const handleAssignUser = async () => {
    if (!selectedCompany || !selectedUser) {
      setError("Please select both a company and a user");
      setSnackbarOpen(true);
      return;
    }

    setUpdating(true);
    try {
      await axiosToken.put("/company/update-user", {
        companyId: selectedCompany.id,
        userId: selectedUser.id,
      });

      setUsers((prev) =>
        prev.map((user) =>
          user.id === selectedUser.id
            ? {
                ...user,
                companyId: selectedCompany.id,
                company: {
                  id: selectedCompany.id,
                  name: selectedCompany.name,
                  logo: selectedCompany.logo,
                },
              }
            : user
        )
      );

      setSuccess(true);
      setError(null);
      setSnackbarOpen(true);
      setSelectedCompany(null);
      setSelectedUser(null);

      setTimeout(fetchData, 2000);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to assign user");
      setSnackbarOpen(true);
    } finally {
      setUpdating(false);
    }
  };

  const handleUnlinkUser = async () => {
    if (!unlinkUser) {
      setError("Please select a user to unlink");
      setSnackbarOpen(true);
      return;
    }

    setUnlinking(true);
    try {
      await axiosToken.put("/company/unlink-user", {
        userId: unlinkUser.id,
      });

      setUsers((prev) =>
        prev.map((user) =>
          user.id === unlinkUser.id
            ? { ...user, companyId: null, company: null }
            : user
        )
      );

      setSuccess(true);
      setError(null);
      setSnackbarOpen(true);
      setUnlinkUser(null);

      setTimeout(fetchData, 2000);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to unlink user");
      setSnackbarOpen(true);
    } finally {
      setUnlinking(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbarOpen(false);
    setSuccess(false);
    setError(null);
  };

  if (loading) {
    return (
      <div className="user-update-container">
        <Card className="user-update-card">
          <CardContent className="card-content">
            <Skeleton className="h-[40px] w-[200px] mb-6" />
            <div className="form-grid">
              <Skeleton className="h-[56px] w-full" />
              <Skeleton className="h-[56px] w-full" />
            </div>
            <Skeleton className="h-[40px] w-[200px] mt-6" />
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="user-update-container">
      {/* Assign User */}
      <Card className="user-update-card">
        <CardContent className="card-content">
          <h2 className="title">Assign Users to Company</h2>
          <div className="form-grid">
            {/* Select Company */}
            <div className="form-section">
              <label className="section-label">Select Company</label>
              <Autocomplete
                options={companies}
                getOptionLabel={(option) => option.name || ""}
                value={selectedCompany}
                onChange={(event, newValue) => setSelectedCompany(newValue)}
                renderInput={(params) => (
                  <TextField {...params} placeholder="Search company..." />
                )}
                renderOption={(props, option) => (
                  <Box
                    component="li"
                    {...props}
                    className="autocomplete-option"
                  >
                    <Avatar
                      src={option.logo}
                      alt={option.name}
                      className="option-avatar"
                    />
                    <span>{option.name}</span>
                  </Box>
                )}
                noOptionsText="No companies found"
              />
            </div>

            {/* Select User */}
            <div className="form-section">
              <label className="section-label">Select User</label>
              <Autocomplete
                options={users}
                getOptionLabel={(option) => {
                  const companyInfo = option.company
                    ? ` - ${option.company.name}`
                    : " - No Company";
                  return `${option.name} (${option.email})${companyInfo}`;
                }}
                value={selectedUser}
                onChange={(event, newValue) => setSelectedUser(newValue)}
                renderInput={(params) => (
                  <TextField {...params} placeholder="Search user..." />
                )}
                renderOption={(props, option) => (
                  <Box
                    component="li"
                    {...props}
                    className="autocomplete-option"
                  >
                    <Avatar
                      src={option.image}
                      alt={option.name}
                      className="option-avatar"
                    />
                    <div className="option-info">
                      <span className="option-name">{option.name}</span>
                      <span className="option-email">{option.email}</span>
                      <span
                        className={
                          option.company ? "option-company" : "option-nocompany"
                        }
                      >
                        {option.company
                          ? `Currently at: ${option.company.name}`
                          : "No company assigned"}
                      </span>
                    </div>
                  </Box>
                )}
                noOptionsText="No users found"
              />
            </div>
          </div>

          <div className="action-section">
            <Button
              variant="contained"
              onClick={handleAssignUser}
              disabled={!selectedCompany || !selectedUser || updating}
              className="assign-button"
            >
              {updating ? "Assigning..." : "Assign User to Company"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Unlink User */}
      <Card className="user-update-card" style={{ marginTop: "2rem" }}>
        <CardContent className="card-content">
          <h2 className="title">Unlink Users from Company</h2>

          <div className="form-block">
            <div className="form-section">
              <label className="section-label">Select Company</label>
              <Autocomplete
                options={companies}
                getOptionLabel={(option) => option.name || ""}
                value={selectedCompany}
                onChange={(event, newValue) => {
                  setSelectedCompany(newValue);
                  setUnlinkUser(null);
                }}
                renderInput={(params) => (
                  <TextField {...params} placeholder="Search company..." />
                )}
                renderOption={(props, option) => (
                  <Box
                    component="li"
                    {...props}
                    className="autocomplete-option"
                  >
                    <Avatar
                      src={option.logo}
                      alt={option.name}
                      className="option-avatar"
                    />
                    <span>{option.name}</span>
                  </Box>
                )}
                noOptionsText="No companies found"
              />
            </div>

            {selectedCompany && (
              <div className="form-section" style={{ marginTop: "1rem" }}>
                <label className="section-label">Select User to Unlink</label>
                <Autocomplete
                  options={users.filter(
                    (user) => user.company?.id === selectedCompany.id
                  )}
                  getOptionLabel={(option) =>
                    `${option.name} (${option.email})`
                  }
                  value={unlinkUser}
                  onChange={(event, newValue) => setUnlinkUser(newValue)}
                  renderInput={(params) => (
                    <TextField {...params} placeholder="Search user..." />
                  )}
                  renderOption={(props, option) => (
                    <Box
                      component="li"
                      {...props}
                      className="autocomplete-option"
                    >
                      <Avatar
                        src={option.image}
                        alt={option.name}
                        className="option-avatar"
                      />
                      <div className="option-info">
                        <span className="option-name">{option.name}</span>
                        <span className="option-email">{option.email}</span>
                      </div>
                    </Box>
                  )}
                  noOptionsText="No users found for this company"
                />
              </div>
            )}
          </div>

          <div className="action-section" style={{ marginTop: "1rem" }}>
            <Button
              variant="outlined"
              color="error"
              onClick={handleUnlinkUser}
              disabled={!unlinkUser || unlinking}
              className="unlink-button"
            >
              {unlinking ? "Unlinking..." : "Unlink User from Company"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "right" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={success ? "success" : "error"}
          variant="filled"
        >
          {success ? "Operation successful!" : error}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default UserUpdate;
