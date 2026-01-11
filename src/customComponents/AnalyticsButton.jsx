/* eslint-disable react/prop-types */
// components/AnalyticsButton.jsx
import { Button } from '@mui/material';
import { Analytics as AnalyticsIcon } from '@mui/icons-material';
import {Link} from 'react-router-dom';

const AnalyticsButton = ({ 
  entityId, 
  entityType, 
  createdOn, 
  variant = "outlined", 
  size = "small" 
}) => {


  // Check if entity was created after Nov 8, 2025
  const cutoffDate = new Date('2025-11-08T00:00:00');
  const entityCreatedDate = new Date(createdOn);
  
  // Return null if entity was created before the cutoff date
  if(!createdOn){
    return null;
  }
  if (entityCreatedDate <= cutoffDate) {
    return null;
  }



  return (
    <Link to={`/entityanalytics/${entityType}/${entityId}`}>
    <Button
      variant={variant}
      size={size}
      startIcon={<AnalyticsIcon />}
      color="info"
      sx={{
          background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
          color: 'white',
          '&:hover': {
              background: 'linear-gradient(135deg, #1565c0 0%, #0d47a1 100%)',
            }
        }}
        >
      Analytics
    </Button>
        </Link>
  );
};

export default AnalyticsButton;