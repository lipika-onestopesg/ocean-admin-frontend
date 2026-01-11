import { useEffect, useState } from 'react';
import { axiosToken } from '@/lib/utils';

const WeeklyGrowthCard = () => {
  const [data, setData] = useState(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("userInfo"));
    axiosToken.get('/analytics/weekly-growth', {
      headers: { authorization: "Bearer " + user.accessToken },
    })
      .then(res => setData(res.data))
      .catch(err => console.error(err));
  }, []);

  return (
    <div className="card">
      <h3>Users Gained (Last 7 Days)</h3>
      {data ? (
        <>
          <p className="count">{data.last7Users}</p>
          <p className={`percent ${data.percentageGain >= 0 ? 'up' : 'down'}`}>
            {data.percentageGain >= 0 ? '▲' : '▼'} {Math.abs(data.percentageGain)}%
          </p>
        </>
      ) : <p>Loading...</p>}
    </div>
  );
};

export default WeeklyGrowthCard;
