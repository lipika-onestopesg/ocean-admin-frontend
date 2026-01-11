import { useEffect, useState } from 'react';
import { axiosToken } from '@/lib/utils';

const TotalUsersCard = () => {
  const [total, setTotal] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("userInfo"));
    axiosToken.get('/analytics/total-users', {
      headers: { authorization: "Bearer " + user.accessToken },
    })
      .then(res => setTotal(res.data.totalUsers))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="card">
      <h3>Total Users</h3>
      {total !== null ? <p className="count">{total}</p> : <p>Loading...</p>}
    </div>
  );
};

export default TotalUsersCard;
