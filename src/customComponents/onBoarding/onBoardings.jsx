import {useEffect, useState} from 'react';
import './onBoardings.css';
import {DataGrid} from '@mui/x-data-grid';
import Button from '@mui/material/Button';
import {Link} from 'react-router-dom';
import {axiosToken} from '@/lib/utils';
import {Skeleton} from '@/components/ui/skeleton';

const OnBoardings = () => {
  const [onBoardings, setOnBoardings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [resolveLaoder, setResolveLoader] = useState(false);


  const fetchOnBoardings = async () => {
    try {
      const user = JSON.parse(localStorage.getItem('userInfo'));
      setError(false);
      setLoading(true);
      const res = await axiosToken.get('/onboarding', {
        headers: {authorization: 'Bearer ' + user.accessToken},
      });
      setOnBoardings(res.data);
      setLoading(false);
    } catch (err) {
      console.log(err);
      err.response && console.log(err.response.data);
      setError(true);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOnBoardings();
  }, []);

    const handleResolve = async (id) => {
    try {
      setResolveLoader(true);
      const res = await resolveOnBoarding(id);
      if (res.status === 200) {
        // Refetch the posts after successful deletion
        fetchOnBoardings();
      }
      setResolveLoader(false);
    } catch (err) {
      console.log(err);
      setResolveLoader(false);
    }
  };

    const resolveOnBoarding = async (id) => {
    setError(false);
    const user = JSON.parse(localStorage.getItem('userInfo'));
    try {
      const res = await axiosToken.put(
        `/onboarding/resolve/${id}`,
        {isResolved: true},
        {
          headers: {authorization: 'Bearer ' + user.accessToken},
        }
      );
      return res;
    } catch (err) {
      console.log(err);
      err.response && console.log(err.response.data);
      setError(true);
      throw err;
    }
  };
  const columns = [
    {
      field: 'createdAt',
      headerName: 'Created On',
      width: 100,
      valueGetter: (value) => `${value.split('T')[0]}`,
    },
    {field: 'name', headerName: 'Company name', width: 150},
    {field: 'companyType', headerName: 'company Type', width: 150},
    {
      field: 'logo',
      headerName: 'Logo',
      width: 100,
      renderCell: (params) => {
        return (
          <div className="companyImageLogo">
            <img src={params.row.companyLogoUrl} alt="" />
          </div>
        );
      },
    },
    {
      field: 'userCountry',
      headerName: 'ISP Country',
      width: 100,
    },
    {field: 'region', headerName: 'ISP region', width: 100},
    {
      field: 'requestedby',
      headerName: 'Submited by',
      width: 150,
      renderCell: (params) => {
        return (
          <div className="">
            <span>{params.row.firstName}</span> <span>{params.row.lastName}</span>
          </div>
        );
      },
    },
    {field: 'jobTitle', headerName: 'Job title', width: 120},
    {field: 'resolvedBy', headerName: 'Resolved By', width: 100},
    {
      field: 'action',
      headerName: 'Action',
      width: 200,
      renderCell: (params) => {
        return (
          <div className="userListBtn">
            <Link
              style={{textDecoration: 'none'}}
              to={'/onboardings/' + params.row.id}
            >
              <Button
                className="btnuserListEdit"
                variant="outlined"
                color="primary"
                size="small"
              >
                View
              </Button>
            </Link>
            <Button
              variant="contained"
              color="primary"
              className=""
              size="small"
              style={{marginLeft: '30px'}}
              disabled={params.row.isResolved || resolveLaoder}
              onClick={() => {
                handleResolve(params.row.id);
              }}
            >
              Resolve
            </Button>
            
          </div>
        );
      },
    },
  ];

  if (loading) {
    return (
      <>
        <div className="companysContainer space-y-3">
          <Skeleton className="h-[50px] w-[100px]" />
          <Skeleton className="h-[100px] w-full rounded-xl" />
          <Skeleton className="h-[50px]  w-full" />
          <Skeleton className="h-[200px] w-full rounded-xl" />
          <Skeleton className="h-[50px]  w-full" />
          <Skeleton className="h-[200px] w-full rounded-xl" />
        </div>
      </>
    );
  }

  return (
    <div className="companysContainer">
      {error ? (
        <>Error while fetching</>
      ) : (
        <div className="companysContainer">
          <div className="companyCreateBtnContainer">
            <Link className="link" to="/createCompany">
              <Button
                className="createCompanyBtn"
                variant="outlined"
                color="secondary"
              >
                Create
              </Button>
            </Link>
          </div>
          <DataGrid
            rows={onBoardings}
            columns={columns}
            initialState={{
              pagination: {
                paginationModel: {page: 0, pageSize: 10},
              },
            }}
            pageSizeOptions={[5, 10]}
          />
        </div>
      )}
    </div>
  );
};

export default OnBoardings;
