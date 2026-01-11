import { useEffect, useState } from "react";
import {useParams} from 'react-router-dom'; // Adjust based on routing
import { Container, Grid, Card, CardContent, Typography, Chip, Box, Divider ,   CircularProgress, IconButton, Button} from "@mui/material";
import PeopleIcon from "@mui/icons-material/People";
import AttachMoneyIcon from "@mui/icons-material/AttachMoney";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import WorkIcon from "@mui/icons-material/Work";
import { axiosToken } from "@/lib/utils";
import DownloadForOfflineIcon from '@mui/icons-material/DownloadForOffline';

const ViewOnBoarding = () => {
  const {id} = useParams(); // Retrieve the contact ID from the URL
  const [company, setCompanies] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchContactDetails = async (Id) => {
    setLoading(true);
    setError(null);
    try {
      const user = JSON.parse(localStorage.getItem('userInfo'));
      const res = await axiosToken.get(`/onboarding/${Id}`, {
        headers: {authorization: 'Bearer ' + user.accessToken},
      });
      setCompanies(res.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch contact details. Please try again later.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContactDetails(id);
  }, [id]);

  if (loading) {
      return (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            height: '100vh',
          }}
        >
          <CircularProgress />
        </div>
      );
    }
  
    if (error) {
      return (
        <Typography color="error" align="center">
          {error}
        </Typography>
      );
    }

  return (<>
  
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
    <div style={{ textAlign: 'left'}}>
            <Button
              variant="contained"
              color="primary"
              onClick={() => window.history.back()}
            >
              Back to List
            </Button>
          </div>
        <Card key={company.id} sx={{ mb: 5, boxShadow: 3, borderRadius: 2, mt: 4 }}>
          <CardContent>
            {/* HEADER SECTION */}
            <Grid container spacing={2} alignItems="center">
              <Grid item>
                <Box sx={{ position:'relative'}} >
                   <a href={company.companyLogoUrl} target="_blank" rel="noopener noreferrer" style={{cursor: 'pointer', position: 'absolute' , right: '10px' , bottom: '10px'}}>
                <IconButton aria-label="download" size="large" >
                    <DownloadForOfflineIcon fontSize="large" />
                </IconButton>
                   </a>
                <img src={company.companyLogoUrl} alt={company.name} />
                </Box>
              </Grid>
              <Grid item>
                <Typography variant="h5" fontWeight="bold">
                  Name: {company.name}
                </Typography>
                <Typography variant="subtitle1" color="textSecondary">
                  Type: {company.companyType}
                </Typography>
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            {/* COMPANY DETAILS */}
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6} md={4}>
              <Typography variant="body2" fontWeight="bold" >Company Website link</Typography>
                <Box display="flex" alignItems="center">
                 
                  <Typography variant="body1">
                    <a href={company.website} target="_blank" rel="noopener noreferrer">
                      {company.website}
                    </a>
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={5}>
              <Typography variant="body2" fontWeight="bold">Company linkedin</Typography>
                <Box display="flex" alignItems="center">
                  
                  <Typography variant="body1">
                    <a href={company.linkedinUrl} target="_blank" rel="noopener noreferrer">
                      {company.linkedinUrl}
                    </a>
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
              <Typography variant="body2" fontWeight="bold">Company Contact</Typography>
                <Box display="flex" alignItems="center">
                  
                  <Typography variant="body1">{company.companyContactEmail}</Typography>
                </Box>
              </Grid>
            </Grid>

            {/* EXTRA DETAILS */}
            <Grid container spacing={2} sx={{ mt: 2 }}>
              <Grid item xs={6} sm={3}>
                <Box display="flex" alignItems="center">
                  <PeopleIcon sx={{ mr: 1 }} />
                  <Typography variant="body2">Employees: {company.employees}</Typography>
                </Box>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Box display="flex" alignItems="center">
                  <AttachMoneyIcon sx={{ mr: 1 }} />
                  <Typography variant="body2">Revenue: {company.revenue}</Typography>
                </Box>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Box display="flex" alignItems="center">
                  <WorkIcon sx={{ mr: 1 }} />
                  <Typography variant="body2">Founded: {company.yearFounded}</Typography>
                </Box>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Box display="flex" alignItems="center">
                  <LocationOnIcon sx={{ mr: 1 }} />
                  <Typography variant="body2">Location: {company.city}, {company.country}</Typography>
                </Box>
              </Grid>
            </Grid>

            {/* TAGS */}
            <Typography sx={{ mt: 2 }} variant="subtitle2" fontWeight="bold">Tags:</Typography>
            <Box >
              {company.tags.length ? company.tags.map((tag, index) => (
                <Chip key={index} label={tag} variant="outlined" sx={{ mr: 1, mb: 1 }} />
              )) : "Not Entered"}
            </Box>
            <Typography sx={{ mt: 4 }} variant="subtitle2" fontWeight="bold">Featured Customers:</Typography>
            <Box >
              {company.featuredCustomers.length ? company.featuredCustomers.map((tag, index) => (
                <Chip key={index} label={tag} variant="outlined" sx={{ mr: 1, mb: 1 }} />
              )): "Not Entered"}
            </Box>

            {/* SECTORS & SERVICES */}
            <Grid  sx={{ mt: 4 }} container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" fontWeight="bold">Sectors:</Typography>
                {company.sectors.map((sector, index) => (
                  <Chip key={index} label={sector} color="primary" sx={{ mr: 1, mb: 1 }} />
                ))}
              </Grid>
              <Grid item xs={12} sm={6}>
                <Typography variant="subtitle2" fontWeight="bold">Services:</Typography>
                {company.services.map((service, index) => (
                  <Chip key={index} label={service} color="secondary" sx={{ mr: 1, mb: 1 }} />
                ))}
              </Grid>
            </Grid>

            {/* OVERVIEW */}
            <Typography variant="subtitle2" sx={{ mt: 2 }} fontWeight="bold">Overview:</Typography>
            <Typography variant="body1" >
              {company.overview}
            </Typography>

            {/* PRODUCTS SECTION */}
            {company.products.length > 0 && (
              <>
                <Typography variant="h6" fontWeight="bold" sx={{ mt: 4 }}>Products</Typography>
                <Grid container spacing={2} sx={{ mt: 2 }}>
                  {company.products.map((product) => (
                    <Grid item xs={12} key={product.id}>
                      <Card sx={{ boxShadow: 2, borderRadius: 2 }}>
                        {
                            product.imageUrl ? 
                            <div style={{position: 'relative'}}>
                                <img src={product.imageUrl} alt={product.name} style={{ width: "100%", height: 180, objectFit: "cover" }} />
                                    <a href={product.imageUrl} target="_blank" rel="noopener noreferrer" style={{cursor: 'pointer', position: 'absolute' , right: '10px' , bottom: '10px'}}>
                                    <IconButton aria-label="download" size="large" >
                                        <DownloadForOfflineIcon fontSize="large" />
                                    </IconButton>
                                    </a>
                            </div>
                            : <div style={{ width: "100%" , background: '#eaeaea', height: 180, objectFit: "cover" , display:"flex" , alignItems: 'center', justifyContent: 'center'}}> No Image Uploaded</div>
                        }
                        <CardContent >
                          <Typography variant="subtitle1" fontWeight="bold">Product Name</Typography>
                          <Typography variant="subtitle2" fontWeight="normal">{product.name ? product.name : 'NA'}</Typography>
                          <Typography variant="subtitle1" fontWeight="bold">Product Overview</Typography>
                          <Typography variant="subtitle2" fontWeight="normal">{product.overview ? product.overview : 'NA'}</Typography>
                          <Typography variant="subtitle1" fontWeight="bold">Product features</Typography>
                          <Typography variant="body2" color="textSecondary">{product.featuresDescription ? product.featuresDescription : 'NA'}</Typography>
                          <Typography variant="subtitle2" fontWeight="bold">Product URL</Typography>
                          {product.productUrl ?  <Typography variant="subtitle1" >
                            <a href={product.productUrl} style={{ border: "1px solid black", padding: "10px" }} target="_blank" rel="noopener noreferrer">View Product</a>
                          </Typography> : '-----'}
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </>
            )}

          </CardContent>
        </Card>

            <Card sx={{ mt: 2, boxShadow: 3, borderRadius: 2, mb:2}}>
                
            <CardContent>
            <Typography variant="h6" fontWeight="bold">
                Personal Info
              </Typography>
            <Grid container sx={{mt:1}} spacing={2}>
              <Grid item xs={12} sm={6} md={4}>
              <Typography variant="body2" fontWeight="bold" >First Name</Typography>
                <Box display="flex" alignItems="center">
                 
                  <Typography variant="body1">
                  
                      {company.firstName}
                 
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={5}>
              <Typography variant="body2" fontWeight="bold">Last Name</Typography>
                <Box display="flex" alignItems="center">
                  
                  <Typography variant="body1">
                    
                      {company.lastName}
               
                  </Typography>
                </Box>
              </Grid>
            </Grid>
            <Grid container sx={{mt: 1}} spacing={2}>
              <Grid item xs={12} sm={6} md={4}>
              <Typography variant="body2" fontWeight="bold" >Job title</Typography>
                <Box display="flex" alignItems="center">
                 
                  <Typography variant="body1">
                      {company.jobTitle}
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={5}>
              <Typography variant="body2" fontWeight="bold">linkedin </Typography>
                <Box display="flex" alignItems="center">
                  
                  <Typography variant="body1">
                    <a href={company.linkedinProfile} target="_blank" rel="noopener noreferrer">
                      {company.linkedinProfile}
                    </a>
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
              <Typography variant="body2" fontWeight="bold">Email address</Typography>
                <Box display="flex" alignItems="center">
                  
                  <Typography variant="body1">{company.email}</Typography>
                </Box>
              </Grid>
            </Grid>
            <Divider sx={{mt: 2}}></Divider>
            <Grid sx={{mt: 0}} container spacing={2}>
            <Grid item xs={12} sm={6} md={8}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                IP Address
              </Typography>
              <Typography variant="body1">{company.ip || 'N/A'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                Country
              </Typography>
              <Typography variant="body1">
                {company.userCountry || 'N/A'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                Country Code 
              </Typography>
              <Typography variant="body1">
                {company.countryCode || 'N/A'}
              </Typography>
            </Grid>
            
            <Grid item xs={12} sm={6} md={4}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                Region
              </Typography>
              <Typography variant="body1">
                {company.regionName || 'N/A'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                City
              </Typography>
              <Typography variant="body1">{company.userCity || 'N/A'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                Zip code
              </Typography>
              <Typography variant="body1">{company.zip || 'N/A'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                Latitude
              </Typography>
              <Typography variant="body1">{company.lat || 'N/A'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                Longitude
              </Typography>
              <Typography variant="body1">{company.lon || 'N/A'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                Time zone
              </Typography>
              <Typography variant="body1">{company.timezone || 'N/A'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                Internet service provider
              </Typography>
              <Typography variant="body1">{company.isp || 'N/A'}</Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Typography variant="subtitle2" sx={{fontWeight: '600'}}>
                Created At
              </Typography>
              <Typography variant="body1">
                {new Date(company.createdAt).toLocaleString() || 'N/A'}
              </Typography>
            </Grid>
            </Grid>
            </CardContent>
        </Card>
        <div style={{ textAlign: 'left', marginTop: '20px'}}>
            <Button
              variant="contained"
              color="primary"
              onClick={() => window.history.back()}
            >
              Back to List
            </Button>
          </div>
    </Container>
    
    </>
  );
};

export default ViewOnBoarding;
